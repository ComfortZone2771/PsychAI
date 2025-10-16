# Next Phase Implementation Plan

This document outlines the specific steps for implementing the next phase of the Assessment Case module, focusing on actual AI processing and enhanced functionality.

## Phase 1: Backend Enhancement (Days 1-3)

### Task 1: Implement Actual Multimodal Processing

**File**: `supabase/functions/_utils/gemini.ts`
**Function**: `processEvidenceFiles`

**Implementation Steps**:

1. Retrieve actual files from Supabase storage
2. Implement Gemini multimodal API calls for:
   - Video transcription
   - Document text extraction
3. Return structured JSON with transcript and extracted text
4. Update database with processed content

**Code Changes**:

```typescript
export async function processEvidenceFiles(supabase: any, caseDetails: Case) {
  // 1. Retrieve files from Supabase storage
  // 2. Process video files with Gemini's ASR capabilities
  // 3. Process document files with Gemini's document understanding
  // 4. Return structured results
}
```

### Task 2: Enhance Psychometric Interpretation

**File**: `supabase/functions/_utils/gemini.ts`
**Function**: `interpretPsychometrics`

**Implementation Steps**:

1. Create detailed prompts for CPP and OPP interpretation
2. Implement structured JSON responses
3. Save interpreted profiles to database

### Task 3: Improve Competency Analysis

**File**: `supabase/functions/_utils/gemini.ts`
**Function**: `analyzeCompetency`

**Implementation Steps**:

1. Enhance prompts with full context
2. Implement detailed scoring with evidence
3. Generate comprehensive narratives

## Phase 2: Frontend Integration (Days 4-6)

### Task 1: Connect Case Creation to Backend

**File**: `services/assessmentCaseService.ts`

**Implementation Steps**:

1. Implement Supabase API calls for case creation
2. Add file upload functionality
3. Connect to Edge Functions for analysis initiation

### Task 2: Implement Tab Content Loading

**File**: `components/AssessmentDashboard.tsx`

**Implementation Steps**:

1. Connect tab content to actual case data
2. Implement loading states
3. Add error handling

### Task 3: Enhance Scores Display

**File**: `components/DetailedScoresView.tsx`

**Implementation Steps**:

1. Connect to competency analysis results
2. Implement evidence viewing
3. Add scoring interactions

## Phase 3: Advanced Features (Days 7-9)

### Task 1: Implement AI Chat Functionality

**File**: `components/ChatAssistant.tsx`

**Implementation Steps**:

1. Connect to Gemini API
2. Implement context-aware responses
3. Add conversation history

### Task 2: Add Report Editing

**File**: `components/ReportEditor.tsx`

**Implementation Steps**:

1. Implement Quill editor
2. Connect to assessment report data
3. Add save functionality

### Task 3: Evidence Management

**File**: `components/DetailedScoresView.tsx`

**Implementation Steps**:

1. Implement evidence snippet viewing
2. Add evidence linking
3. Enable evidence annotation

## Phase 4: Testing and Optimization (Days 10-12)

### Task 1: Unit Testing

**Files**: Various utility and service files

**Implementation Steps**:

1. Add unit tests for utility functions
2. Test Edge Functions
3. Validate data transformations

### Task 2: Integration Testing

**Files**: All component and service files

**Implementation Steps**:

1. Test end-to-end workflow
2. Validate database operations
3. Verify AI processing pipeline

### Task 3: Performance Optimization

**Files**: All component and service files

**Implementation Steps**:

1. Implement caching
2. Optimize database queries
3. Add loading optimizations

## Detailed Implementation: Multimodal Processing

Let's start with the most critical enhancement - actual multimodal processing in the `processEvidenceFiles` function.

### Current Implementation (Mock Data):

```typescript
export async function processEvidenceFiles(supabase: any, caseDetails: Case) {
  console.log(
    `Processing evidence files for case ${caseDetails.id} using Gemini's multimodal capabilities`
  );

  // Mock data - to be replaced with actual processing
  const mockResult = {
    transcript: `Interviewer: Tell me about your strategic capabilities...`,
    extractedDocumentText: `Mock extracted text from documents...`,
  };

  // Save mock results to database
  // ... database update code ...

  return mockResult;
}
```

### Enhanced Implementation (Actual Processing):

```typescript
export async function processEvidenceFiles(supabase: any, caseDetails: Case) {
  console.log(
    `Processing evidence files for case ${caseDetails.id} using Gemini's multimodal capabilities`
  );

  let transcript = "";
  let extractedDocumentText = "";

  // Process video files
  for (const media of caseDetails.case_media || []) {
    try {
      // Retrieve file from Supabase storage
      const { data: fileData, error: fileError } = await supabase.storage
        .from("media")
        .download(media.storage_path);

      if (fileError) {
        console.error(
          `Error downloading media file ${media.storage_path}:`,
          fileError
        );
        continue;
      }

      // Process with Gemini's multimodal capabilities
      const videoProcessingResult = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: "Transcribe this video interview and extract key information about the candidate's competencies.",
              },
              {
                inline_data: {
                  mime_type: media.mime_type,
                  data: fileData, // This would need to be base64 encoded
                },
              },
            ],
          },
        ],
      });

      transcript += videoProcessingResult.text + "\n\n";
    } catch (error) {
      console.error(`Error processing media file ${media.id}:`, error);
    }
  }

  // Process document files
  for (const doc of caseDetails.documents || []) {
    try {
      // Retrieve file from Supabase storage
      const { data: fileData, error: fileError } = await supabase.storage
        .from("documents")
        .download(doc.storage_path);

      if (fileError) {
        console.error(
          `Error downloading document file ${doc.storage_path}:`,
          fileError
        );
        continue;
      }

      // Process with Gemini's document understanding
      const documentProcessingResult = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: "Extract all relevant text from this document, focusing on the candidate's experience, skills, and qualifications.",
              },
              {
                inline_data: {
                  mime_type: doc.mime_type,
                  data: fileData, // This would need to be base64 encoded
                },
              },
            ],
          },
        ],
      });

      extractedDocumentText += documentProcessingResult.text + "\n\n";
    } catch (error) {
      console.error(`Error processing document file ${doc.id}:`, error);
    }
  }

  const result = {
    transcript: transcript.trim(),
    extractedDocumentText: extractedDocumentText.trim(),
  };

  // Save results to database
  // ... database update code ...

  return result;
}
```

## Implementation Priority

1. **Day 1**: Implement actual multimodal processing in `processEvidenceFiles`
2. **Day 2**: Enhance psychometric interpretation and competency analysis
3. **Day 3**: Connect frontend to backend APIs
4. **Day 4**: Implement tab content loading
5. **Day 5**: Add report editing functionality
6. **Day 6**: Implement AI chat functionality
7. **Day 7**: Add evidence management
8. **Day 8**: Implement unit tests
9. **Day 9**: Conduct integration testing
10. **Day 10**: Optimize performance
11. **Day 11**: Final bug fixes
12. **Day 12**: Documentation and deployment preparation

## Success Criteria

### Technical Success:

- All Edge Functions process actual data
- Frontend connects to backend services
- AI processing works with real files
- Database operations are secure and efficient

### User Experience Success:

- Dashboard loads and displays data correctly
- Case creation workflow is smooth
- AI chat provides helpful responses
- Report editing is intuitive

### Performance Success:

- Processing times are acceptable
- Database queries are optimized
- Caching reduces load times
- Error handling is robust

## Risk Mitigation

### Technical Risks:

- Gemini API rate limits → Implement queuing and retry logic
- File size limitations → Add file compression/preprocessing
- Database performance → Optimize queries and add indexing

### User Experience Risks:

- Complex workflows → Add guided tours and tooltips
- Slow processing → Implement progress indicators
- Data loss → Add auto-save functionality

### Security Risks:

- Unauthorized access → Validate all inputs and permissions
- Data exposure → Encrypt sensitive data
- API key exposure → Use environment variables and rotation

## Resources Needed

### Development:

- 1 Senior Full-Stack Developer
- 1 QA Engineer (part-time)
- 1 UX Designer (part-time)

### Infrastructure:

- Supabase project with Edge Functions
- Gemini API access
- Storage for media/documents
- Monitoring and logging services

### Timeline:

- 12 days for complete implementation
- 3 days for testing and optimization
- 2 days for documentation and deployment
