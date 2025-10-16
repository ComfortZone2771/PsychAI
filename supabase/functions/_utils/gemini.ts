// supabase/functions/_utils/gemini.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// Using the same import pattern as in services/geminiService.ts
import { GoogleGenAI } from "@google/genai";
import { Case, CompetencyAgentResultDto, CppProfileDto, FullRubricData, OppProfileDto, AssessmentReportDto } from './types.ts';

// The Deno.env.get() API is correct for Supabase Edge Functions.
const ai = new GoogleGenAI({ apiKey: Deno.env.get('GEMINI_API_KEY')! });

/**
 * A generic function to call the Gemini API and parse a JSON response.
 * @param model - The Gemini model to use.
 * @param prompt - The text prompt.
 * @param responseSchema - The expected JSON schema for the response.
 * @returns The parsed JSON object.
 */
async function generateStructuredResponse(model: string, prompt: string, responseSchema: any): Promise<any> {
    try {
        console.log(`Calling Gemini model ${model}...`);
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating structured response from Gemini:", error);
        // In a real app, you might have more sophisticated error handling or retries.
        throw new Error(`Gemini API call failed: ${error.message}`);
    }
}

/**
 * Generate embeddings for text using Gemini's text-embedding-004 model
 * @param text - The text to generate embeddings for
 * @returns The embedding vector as an array of numbers
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    try {
        console.log(`Generating embedding for text: ${text.substring(0, 50)}...`);
        const response = await ai.models.embedContent({
            model: 'models/text-embedding-004',
            contents: {
                parts: [{
                    text: text
                }]
            }
        });
        
        const embedding = response.embeddings[0].values;
        return embedding;
    } catch (error) {
        console.error("Error generating embedding from Gemini:", error);
        throw new Error(`Gemini embedding API call failed: ${error.message}`);
    }
}

/**
 * Process evidence files using Gemini's multimodal capabilities
 * This tool handles both transcription and document extraction in a single call
 * Also generates embeddings for document chunks for RAG
 */
export async function processEvidenceFiles(supabase: any, caseDetails: Case) {
    console.log(`Processing evidence files for case ${caseDetails.id} using Gemini's multimodal capabilities`);
    
    try {
        // Initialize arrays to collect results
        let allTranscripts: string[] = [];
        let allDocumentTexts: string[] = [];
        
        // Process media files (video/audio) for transcription
        for (const media of caseDetails.case_media || []) {
            try {
                console.log(`Processing media file: ${media.file_name}`);
                
                // Download the media file from Supabase storage
                const { data: mediaData, error: mediaError } = await supabase.storage
                    .from('media')
                    .download(media.storage_path);
                
                if (mediaError) {
                    console.error(`Error downloading media file ${media.file_name}:`, mediaError);
                    continue;
                }
                
                // Convert Blob to ArrayBuffer
                const arrayBuffer = await mediaData.arrayBuffer();
                const uint8Array = new Uint8Array(arrayBuffer);
                
                // Create a Blob from the data
                const fileBlob = new Blob([uint8Array], { type: mediaData.type });
                
                // Upload file to Gemini's File API
                const uploadedFile = await ai.files.upload({
                    file: fileBlob,
                    config: {
                        displayName: media.file_name,
                        mimeType: mediaData.type
                    }
                });
                
                // Wait for file processing to complete
                let fileStatus = await ai.files.get({ name: uploadedFile.name });
                while (fileStatus.state === 'PROCESSING') {
                    await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
                    fileStatus = await ai.files.get({ name: uploadedFile.name });
                    console.log(`File ${media.file_name} processing status: ${fileStatus.state}`);
                }
                
                if (fileStatus.state === 'FAILED') {
                    throw new Error(`File processing failed for ${media.file_name}`);
                }
                
                // Use Gemini to transcribe the audio/video
                const prompt = "Please provide a detailed transcript of all spoken content in this audio/video file. Include speaker identification where possible.";
                
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: [
                        prompt,
                        {
                            fileData: {
                                mimeType: uploadedFile.mimeType,
                                fileUri: uploadedFile.uri
                            }
                        }
                    ]
                });
                
                const transcript = response.text.trim();
                allTranscripts.push(transcript);
                
                // Save transcript to database
                const transcriptData = {
                    case_id: caseDetails.id,
                    case_media_id: media.id,
                    organization_id: caseDetails.organization_id,
                    content: transcript,
                    status: 'Complete',
                    created_at: new Date().toISOString(),
                    last_updated_at: new Date().toISOString()
                };
                
                // Check if transcript already exists
                const { data: existingTranscript } = await supabase
                    .from('transcripts')
                    .select('id')
                    .eq('case_media_id', media.id)
                    .single();
                
                if (existingTranscript) {
                    // Update existing transcript
                    await supabase
                        .from('transcripts')
                        .update(transcriptData)
                        .eq('id', existingTranscript.id);
                } else {
                    // Insert new transcript
                    await supabase
                        .from('transcripts')
                        .insert(transcriptData);
                }
                
                // Update media status
                await supabase
                    .from('case_media')
                    .update({ status: 'Complete', last_updated_at: new Date().toISOString() })
                    .eq('id', media.id);
                    
                // Clean up the uploaded file
                await ai.files.delete({ name: uploadedFile.name });
                    
            } catch (error) {
                console.error(`Error processing media file ${media.file_name}:`, error);
                // Update media status to error
                await supabase
                    .from('case_media')
                    .update({ status: 'Error', last_updated_at: new Date().toISOString() })
                    .eq('id', media.id);
            }
        }
        
        // Process document files (PDFs, etc.) for text extraction and chunking
        for (const doc of caseDetails.documents || []) {
            try {
                console.log(`Processing document file: ${doc.file_name}`);
                
                // Download the document from Supabase storage
                const { data: docData, error: docError } = await supabase.storage
                    .from('documents')
                    .download(doc.storage_path);
                
                if (docError) {
                    console.error(`Error downloading document ${doc.file_name}:`, docError);
                    continue;
                }
                
                // Convert Blob to ArrayBuffer
                const arrayBuffer = await docData.arrayBuffer();
                const uint8Array = new Uint8Array(arrayBuffer);
                
                // Create a Blob from the data
                const fileBlob = new Blob([uint8Array], { type: docData.type });
                
                // For smaller documents, we can process them directly
                // For larger documents, we would use the File API like with media files
                let extractedText = '';
                
                if (fileBlob.size < 20 * 1024 * 1024) { // Less than 20MB
                    // Process directly as inline data
                    const base64Data = Buffer.from(arrayBuffer).toString('base64');
                    
                    const prompt = "Please extract all text content from this document and provide a clean, structured text output. Preserve headings and structure where possible.";
                    
                    const response = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: [
                            prompt,
                            {
                                inlineData: {
                                    mimeType: docData.type,
                                    data: base64Data
                                }
                            }
                        ]
                    });
                    
                    extractedText = response.text.trim();
                } else {
                    // For larger files, use the File API
                    const uploadedFile = await ai.files.upload({
                        file: fileBlob,
                        config: {
                            displayName: doc.file_name,
                            mimeType: docData.type
                        }
                    });
                    
                    // Wait for file processing to complete
                    let fileStatus = await ai.files.get({ name: uploadedFile.name });
                    while (fileStatus.state === 'PROCESSING') {
                        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
                        fileStatus = await ai.files.get({ name: uploadedFile.name });
                        console.log(`File ${doc.file_name} processing status: ${fileStatus.state}`);
                    }
                    
                    if (fileStatus.state === 'FAILED') {
                        throw new Error(`File processing failed for ${doc.file_name}`);
                    }
                    
                    const prompt = "Please extract all text content from this document and provide a clean, structured text output. Preserve headings and structure where possible.";
                    
                    const response = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: [
                            prompt,
                            {
                                fileData: {
                                    mimeType: uploadedFile.mimeType,
                                    fileUri: uploadedFile.uri
                                }
                            }
                        ]
                    });
                    
                    extractedText = response.text.trim();
                    
                    // Clean up the uploaded file
                    await ai.files.delete({ name: uploadedFile.name });
                }
                
                allDocumentTexts.push(extractedText);
                
                // Save extracted text to database
                await supabase
                    .from('documents')
                    .update({ 
                        extracted_text: extractedText, 
                        status: 'Complete',
                        last_updated_at: new Date().toISOString()
                    })
                    .eq('id', doc.id);
                
                // Chunk the document and generate embeddings for RAG
                const chunks = chunkText(extractedText, 1000); // Chunk by 1000 characters
                const documentChunks = [];
                
                for (let i = 0; i < chunks.length; i++) {
                    const chunk = chunks[i];
                    try {
                        // Generate embedding for the chunk
                        const embedding = await generateEmbedding(chunk);
                        
                        documentChunks.push({
                            document_id: doc.id,
                            case_id: caseDetails.id,
                            organization_id: caseDetails.organization_id,
                            chunk_text: chunk,
                            chunk_index: i,
                            embedding: embedding,
                            created_at: new Date().toISOString()
                        });
                    } catch (embeddingError) {
                        console.error(`Error generating embedding for chunk ${i} of document ${doc.file_name}:`, embeddingError);
                        // Continue with other chunks even if one fails
                    }
                }
                
                // Save document chunks with embeddings to database
                if (documentChunks.length > 0) {
                    const { error: chunkError } = await supabase
                        .from('document_chunks')
                        .insert(documentChunks);
                    
                    if (chunkError) {
                        console.error(`Error saving document chunks for ${doc.file_name}:`, chunkError);
                    } else {
                        console.log(`Saved ${documentChunks.length} chunks for document ${doc.file_name}`);
                    }
                }
                    
            } catch (error) {
                console.error(`Error processing document ${doc.file_name}:`, error);
                // Update document status to error
                await supabase
                    .from('documents')
                    .update({ status: 'Error', last_updated_at: new Date().toISOString() })
                    .eq('id', doc.id);
            }
        }
        
        // Combine all results
        const result = {
            transcript: allTranscripts.join('\n\n--- MEDIA FILE BREAK ---\n\n'),
            extractedDocumentText: allDocumentTexts.join('\n\n--- DOCUMENT BREAK ---\n\n')
        };
        
        console.log(`Successfully processed ${allTranscripts.length} media files and ${allDocumentTexts.length} documents`);
        return result;
        
    } catch (error) {
        console.error("Error in processEvidenceFiles:", error);
        throw new Error(`Failed to process evidence files: ${error.message}`);
    }
}

/**
 * Simple text chunking function
 * @param text - The text to chunk
 * @param chunkSize - The size of each chunk in characters
 * @returns Array of text chunks
 */
function chunkText(text: string, chunkSize: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.substring(i, i + chunkSize));
    }
    return chunks;
}

/**
 * Analyze a single competency using the evidence and rubrics with RAG
 * This is a tool that the central agent calls for each competency
 */
export async function analyzeCompetency(
    competencyName: string,
    evidenceText: string,
    cppScore: string,
    oppStyles: { primary: string, secondary: string[] },
    rubricDefinition: any,
    taskNumber?: number
): Promise<any> {
    // Define the response schema directly instead of using Type enum
    const responseSchema = {
        type: "OBJECT",
        properties: {
            competencyName: { type: "STRING" },
            indicatorScores: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        indicator: { type: "STRING" },
                        score: { type: "NUMBER" },
                        evidence: { type: "STRING" }
                    },
                    required: ["indicator", "score", "evidence"],
                }
            },
            synthesizedNarrative: { type: "STRING" },
            finalScore: { type: "NUMBER" }
        },
        required: ["competencyName", "indicatorScores", "synthesizedNarrative", "finalScore"],
    };

    const taskSpecificInstruction = taskNumber ? `This evaluation is specifically for Task ${taskNumber}. Focus your analysis on how the candidate's behavior and examples relate to this specific task.` : '';
    
    const prompt = `
        You are an expert Industrial Psychologist conducting a psychometric assessment. Analyze the provided evidence to evaluate the candidate on the "${competencyName}" competency.
        
        ${taskSpecificInstruction}
        
        EVIDENCE TEXT:
        ---
        ${evidenceText}
        ---

        CANDIDATE PSYCHOMETRIC PROFILE:
        - CPP Score: ${cppScore || 'Not provided'}
        - Primary OPP Leadership Style: ${oppStyles.primary || 'Not provided'}
        - Secondary OPP Leadership Styles: ${oppStyles.secondary?.join(', ') || 'None provided'}

        RUBRIC FOR "${competencyName}":
        - Description: ${rubricDefinition.description}
        - Indicators: ${JSON.stringify(rubricDefinition.indicators)}

        INSTRUCTIONS:
        1. Carefully read all evidence and compare it against the rubric indicators.
        2. For each indicator, provide a score from 1-5 (1=Needs Development, 3=Meets Expectations, 5=Exceeds Expectations) and a brief, evidence-based rationale.
        3. Extract 2-3 direct quotes from the evidence as supporting examples.
        4. Calculate a final, weighted score for the overall competency (1-5).
        5. Write a synthesized narrative that weaves together the evidence, scores, and psychometric interpretation.
        6. Return a single, valid JSON object matching the specified schema.
        
        EXAMPLE RESPONSE FORMAT:
        {
          "competencyName": "${competencyName}",
          "indicatorScores": [
            {
              "indicator": "Example Indicator",
              "score": 4,
              "evidence": "The candidate demonstrated strong skills in this area by..."
            }
          ],
          "synthesizedNarrative": "Overall, the candidate showed...",
          "finalScore": 4.2
        }
    `;
    
    return await generateStructuredResponse('gemini-2.5-pro', prompt, responseSchema);
}

/**
 * Generate the final draft report from competency narratives
 * This is the final tool call in the process
 */
export async function generateDraftReport(narratives: string[], competencyScores: number[]): Promise<any> {
    // Define the response schema directly instead of using Type enum
    const responseSchema = {
        type: "OBJECT",
        properties: {
            overallSummary: { type: "STRING" },
            areasOfStrength: { type: "ARRAY", items: { type: "STRING" } },
            areasOfDevelopment: { type: "ARRAY", items: { type: "STRING" } },
            recommendations: { type: "ARRAY", items: { type: "STRING" } }
        },
        required: ["overallSummary", "areasOfStrength", "areasOfDevelopment", "recommendations"],
    };

    const prompt = `
        You are an expert report writer for psychometric assessments. Synthesize the provided competency narratives and scores into a comprehensive final report draft.
        
        COMPETENCY NARRATIVES AND SCORES:
        ---
        ${JSON.stringify(narratives.map((n, i) => ({ narrative: n, score: competencyScores[i] })), null, 2)}
        ---

        INSTRUCTIONS:
        1. Write a compelling, holistic "Overall Summary" based on all competency narratives (3-5 sentences).
        2. Identify the top 3-4 key strengths and list them as bullet points with brief explanations.
        3. Identify the top 3-4 key development areas and list them as bullet points with brief explanations.
        4. Provide 3-5 actionable recommendations for development.
        5. Return a single, valid JSON object with the specified fields.
        
        EXAMPLE RESPONSE FORMAT:
        {
          "overallSummary": "This candidate demonstrates...",
          "areasOfStrength": [
            "Strong leadership capabilities evident through...",
            "Excellent strategic thinking as shown by..."
          ],
          "areasOfDevelopment": [
            "Opportunity to improve communication skills...",
            "Could benefit from additional experience in..."
          ],
          "recommendations": [
            "Consider enrolling in a leadership development program...",
            "Seek opportunities to lead cross-functional projects..."
          ]
        }
    `;

    return await generateStructuredResponse('gemini-2.5-flash', prompt, responseSchema);
}

// =================================================================
// LEGACY FUNCTIONS (to be deprecated)
// These functions implement the original multi-agent approach
// =================================================================

// In a real implementation, this would involve calling Gemini's multimodal models.
// For now, it returns mock data to simulate the process.
export async function transcribeAndExtract(supabase: any, caseDetails: Case) {
    console.log(`Simulating transcription and extraction for case ${caseDetails.id}`);
    
    // Simulate updating documents
    for (const doc of caseDetails.documents || []) {
        const mockText = `Mock extracted text for ${doc.file_name}. Contains keywords related to leadership, project management, and financial acumen. The candidate highlights their experience in managing teams and complex budgets.`;
        await supabase.from('documents').update({ extracted_text: mockText, status: 'Complete' }).eq('id', doc.id);
    }

    // Simulate creating transcripts
    for (const media of caseDetails.case_media || []) {
         const mockTranscript = {
            content: `Interviewer: Tell me about your strategic capabilities. Candidate: I developed a five-year plan that resulted in a 20% market share increase. I focus on data-driven decisions and long-term vision. Interviewer: How do you handle change? Candidate: I believe in transparent communication and getting buy-in from all stakeholders.`,
            // segments_json could be populated here as well
         };
         // Check if a transcript already exists for this media
         const { data: existing } = await supabase.from('transcripts').select('id').eq('case_media_id', media.id).single();
         if (existing) {
            await supabase.from('transcripts').update({ content: mockTranscript.content }).eq('id', existing.id);
         } else {
            await supabase.from('transcripts').insert({
                case_id: caseDetails.id,
                case_media_id: media.id,
                organization_id: caseDetails.organization_id,
                content: mockTranscript.content,
                status: 'Complete'
            });
         }
    }

    return { success: true };
}

// Phase 2: Psychometric Interpretation
export async function interpretPsychometrics(caseDetails: Case, rubrics: FullRubricData) {
    // Define the response schema directly instead of using Type enum
    const responseSchema = {
        type: "OBJECT",
        properties: {
            oppProfile: { 
                type: "OBJECT", 
                properties: { 
                    Success: { type: "BOOLEAN" }, 
                    Narrative: { type: "STRING" }, 
                    PrimaryLeadershipStyleName: { type: "STRING" } 
                } 
            },
            cppProfile: { 
                type: "OBJECT", 
                properties: { 
                    Success: { type: "BOOLEAN" }, 
                    Narrative: { type: "STRING" }, 
                    RawCppScore: { type: "STRING" } 
                } 
            }
        }
    };

    const prompt = `
        Analyze the provided psychometric data and rubric definitions to generate a professional narrative interpretation.
        
        Candidate Data:
        - CPP Score: ${caseDetails.cpp_score}
        - Primary OPP Leadership Style: ${caseDetails.primary_opp_style}
        - Secondary OPP Leadership Styles: ${caseDetails.secondary_opp_styles?.join(', ')}

        Rubric Data:
        - CPP Definitions: ${JSON.stringify(rubrics.cppDefinitions)}
        - OPP Definitions: ${JSON.stringify(rubrics.oppDefinitions)}

        Generate two separate JSON objects: one for the OPP profile and one for the CPP profile, including a detailed narrative for each.
    `;

    const result = await generateStructuredResponse('gemini-2.5-flash', prompt, responseSchema);
    return result as { oppProfile: OppProfileDto, cppProfile: CppProfileDto };
}

// Phase 3/4: Competency Analysis Agent
export async function runCompetencyAgent(
    competencyName: string,
    caseDetails: Case,
    oppProfile: OppProfileDto,
    cppProfile: CppProfileDto,
    allExtractedText: string,
    rubrics: FullRubricData
): Promise<CompetencyAgentResultDto> {
    // Extract the base competency name (without task suffix)
    const baseCompetencyName = competencyName.replace(/ - Task \d+$/, '');
    const competencyRubric = rubrics.competencies.find(c => c.name === baseCompetencyName);
    if (!competencyRubric) {
        throw new Error(`Rubric for competency "${baseCompetencyName}" not found.`);
    }

    // Define the response schema directly instead of using Type enum
    const responseSchema = {
        type: "OBJECT",
        properties: {
            Success: { type: "BOOLEAN" },
            CaseId: { type: "STRING" },
            OrganizationId: { type: "STRING" },
            CompetencyName: { type: "STRING" },
            ConciseSummary: { type: "STRING" },
            DetailedNarrative: { type: "STRING" },
            EvidenceSnippets: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: { source: { type: "STRING" }, text: { type: "STRING" } },
                    required: ["source", "text"],
                }
            },
            IndicatorScores: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        indicator_name: { type: "STRING" },
                        score: { type: "NUMBER" },
                        rationale: { type: "STRING" }
                    },
                    required: ["indicator_name", "score", "rationale"],
                }
            },
            FinalScore: { type: "NUMBER" },
        },
        required: ["Success", "CompetencyName", "ConciseSummary", "DetailedNarrative", "EvidenceSnippets", "IndicatorScores", "FinalScore"],
    };

    // Check if this is a task-specific analysis
    const taskMatch = competencyName.match(/ - Task (\d+)$/);
    const taskNumber = taskMatch ? parseInt(taskMatch[1]) : null;
    
    const taskSpecificInstruction = taskNumber ? `This evaluation is specifically for Task ${taskNumber}. Focus your analysis on how the candidate's behavior and examples relate to this specific task.` : '';
    
    const prompt = `
        You are an expert Industrial Psychologist. Analyze the provided context to score the candidate on the "${competencyName}" competency.
        
        ${taskSpecificInstruction}
        
        CONTEXT (Includes all transcripts and documents):
        ---
        ${allExtractedText}
        ---

        PSYCHOMETRIC PROFILES:
        - OPP Profile: ${JSON.stringify(oppProfile)}
        - CPP Profile: ${JSON.stringify(cppProfile)}

        RUBRIC FOR "${baseCompetencyName}":
        - Description: ${competencyRubric.description}
        - Indicators: ${JSON.stringify(competencyRubric.indicators)}

        TASKS:
        1.  Carefully read all context and compare it against the rubric indicators.
        2.  For each indicator, provide a score from 1-5 and a brief, evidence-based rationale.
        3.  Extract 2-3 direct quotes from the context as evidence snippets.
        4.  Calculate a final, weighted score for the overall competency.
        5.  Write a concise summary and a detailed narrative for the competency.
        6.  Return a single, valid JSON object matching the specified schema. Do not include any other text or markdown.
    `;
    
    const result = await generateStructuredResponse('gemini-2.5-pro', prompt, responseSchema);
    // Add IDs after generation
    result.CaseId = caseDetails.id;
    result.OrganizationId = caseDetails.organization_id;
    
    // If this is a task-specific analysis, extract the task number
    if (taskNumber) {
        result.TaskNumber = taskNumber;
    }

    return result as CompetencyAgentResultDto;
}

// Phase 5: Report Generation
export async function generateReportDraft(caseDetails: Case, results: CompetencyAgentResultDto[]): Promise<Partial<AssessmentReportDto>> {
    const competencySummaries = results.map(r => ({
        Competency: r.CompetencyName,
        Score: r.FinalScore,
        Summary: r.ConciseSummary
    }));

    // Define the response schema directly instead of using Type enum
    const responseSchema = {
        type: "OBJECT",
        properties: {
            overall_report_summary: { type: "STRING" },
            strengths_bullets: { type: "ARRAY", items: { type: "STRING" } },
            development_bullets: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["overall_report_summary", "strengths_bullets", "development_bullets"],
    };

    const prompt = `
        You are an expert report writer for psychometric assessments. Synthesize the provided competency analysis results into a final report draft.
        
        RESULTS:
        ---
        ${JSON.stringify(competencySummaries, null, 2)}
        ---

        TASKS:
        1. Write a compelling, holistic "Overall Report Summary" based on all competencies.
        2. Identify the top 3-4 key strengths and list them as bullet points.
        3. Identify the top 3-4 key development areas and list them as bullet points.
        4. Return a single, valid JSON object with the fields: overall_report_summary, strengths_bullets, development_bullets.
    `;

    return await generateStructuredResponse('gemini-2.5-flash', prompt, responseSchema) as Partial<AssessmentReportDto>;
}