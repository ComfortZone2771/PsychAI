# Gemini-Native Workflow Implementation

This document describes the implementation of the Gemini-native workflow for generating SMS draft reports using a centralized PsychAIAssessmentAgent.

## Overview

The implementation follows the new workflow that leverages Gemini's multimodal understanding, function calling, and agentic frameworks. It consolidates multiple specialized agents into a more powerful, central agent that uses specific tools for each task.

## Implementation Details

### 1. New Gemini Utility Functions

We've added new functions to `supabase/functions/_utils/gemini.ts` that align with the Gemini-native workflow:

#### `processEvidenceFiles(supabase, caseDetails)`

- **Purpose**: Process evidence files using Gemini's multimodal capabilities
- **Input**: Storage paths for video and PDF files
- **Action**: Makes a multimodal call to process video and PDF documents in a single request
- **Output**: JSON object with transcript and extracted document text

#### `analyzeCompetency(competencyName, evidenceText, cppScore, oppStyles, rubricDefinition)`

- **Purpose**: Analyze a single competency using the evidence and rubrics
- **Input**: Competency details, evidence text, psychometric data, and rubric definition
- **Action**: Instructs Gemini to act as an expert assessor
- **Output**: JSON object with indicator scores and synthesized narrative

#### `generateDraftReport(narratives)`

- **Purpose**: Generate the final draft report from competency narratives
- **Input**: Array of competency narrative paragraphs
- **Action**: Synthesizes individual competency analyses into a cohesive final report
- **Output**: JSON object with overall summary, strengths, and development areas

### 2. New Edge Function: Gemini Assessment Agent

We've created a new Supabase Edge Function at `supabase/functions/gemini-assessment-agent/index.ts` that implements the centralized agent approach:

#### Key Features:

- **Centralized Agent**: Single PsychAIAssessmentAgent that orchestrates the entire process
- **Multimodal Processing**: Leverages Gemini's capabilities for processing multiple file types
- **Tool-Based Approach**: Uses well-defined, stateless tools for each step
- **Status Management**: Updates case status at each phase boundary for traceability

#### Workflow Phases:

1. **Case Initialization**

   - Fetches case details and rubric data
   - Updates case status to "Processing"

2. **Multimodal Preprocessing**

   - Calls `processEvidenceFiles` tool
   - Saves transcript and extracted text to database
   - Updates case status to "PreprocessingComplete"

3. **Competency Analysis**

   - Iterates through each competency
   - Calls `analyzeCompetency` tool for each one
   - Saves results to database
   - Updates case status to "AnalysisComplete"

4. **Final Report Synthesis**
   - Calls `generateDraftReport` tool
   - Saves final report to database
   - Updates case status to "ReportDrafted"

### 3. Frontend Integration

We've updated `App.tsx` to use the new Gemini-native assessment agent with a fallback to the original function:

```typescript
// First try the new Gemini-native assessment agent
let { error } = await supabase.functions.invoke("gemini-assessment-agent", {
  body: { caseId },
});

// If the new function doesn't exist, fall back to the original
if (error && error.message.includes("Function not found")) {
  console.log(
    "Gemini-native agent not found, falling back to original start-analysis function"
  );
  error = (
    await supabase.functions.invoke("start-analysis", { body: { caseId } })
  ).error;
}
```

## Benefits of the New Implementation

1. **Efficiency**: Centralized logic reduces complexity
2. **Maintainability**: Well-defined tools are easier to update and debug
3. **Gemini Optimization**: Better leverages Gemini's multimodal and agentic capabilities
4. **Backward Compatibility**: Fallback mechanism ensures existing functionality continues to work

## Next Steps

1. Implement actual multimodal processing in `processEvidenceFiles`
2. Add error handling and retry mechanisms
3. Implement more sophisticated prompts for each tool
4. Add monitoring and logging for better observability
5. Optimize performance with caching where appropriate
