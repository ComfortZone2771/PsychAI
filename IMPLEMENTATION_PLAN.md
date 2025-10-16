# Implementation Plan

This document outlines the implementation plan for the Assessment Case module based on the provided database schema and requirements.

## 1. Database Schema Alignment

### Tables to Implement

1. **cases** - Main case table with all psychometric fields
2. **case_media** - Media files associated with cases
3. **documents** - Document files associated with cases
4. **transcripts** - Transcripts of media files
5. **competencies** - Competency definitions
6. **indicators** - Indicators for each competency
7. **competency_analysis_results** - Results of competency analysis
8. **indicator_score_items** - Individual indicator scores
9. **assessment_reports** - Final assessment reports
10. **cpp_level_definitions** - CPP level definitions
11. **opp_leadership_style_definitions** - OPP leadership style definitions

## 2. Backend Implementation (Supabase Edge Functions)

### 2.1. Gemini Assessment Agent

File: `supabase/functions/gemini-assessment-agent/index.ts`

#### Phases to Implement:

1. **Phase 0: Trigger** - Orchestrator initiated (QueuedForProcessing)
2. **Phase 1: Preprocessing** - Unified Gemini calls for ASR/Text Extraction (PreprocessingComplete)
3. **Phase 2: Psychometrics** - CPP & OPP Agents interpret inputs (PsychometricAnalysisComplete)
4. **Phase 3: Competency** - 5 Concurrent Agents analyze competencies (ConsolidatingResults)
5. **Phase 4: Reporting** - Report Agent synthesizes results (ReportDrafted)

### 2.2. Utility Functions

File: `supabase/functions/_utils/db.ts`

Functions to implement:

- `fetchRubricData` - Fetch competencies, indicators, CPP definitions, and OPP definitions
- `fetchCaseWithDetails` - Fetch case with media, documents, and transcripts
- `updateCaseStatus` - Update case status

### 2.3. Gemini Utility Functions

File: `supabase/functions/_utils/gemini.ts`

Functions to implement:

- `processEvidenceFiles` - Process video and document files
- `interpretPsychometrics` - Interpret CPP and OPP profiles
- `analyzeCompetency` - Analyze a single competency
- `generateReportDraft` - Generate final report draft

## 3. Frontend Implementation (React Components)

### 3.1. Case Creation

Component: `components/NewAssessmentCaseModal.tsx`

Fields to implement:

- Candidate information (name, pronoun, company, title, description)
- Psychometric inputs (CPP score, primary/secondary OPP styles)
- File uploads (video, documents)

### 3.2. Case Management

Component: `components/Dashboard.tsx`

Features to implement:

- Case listing with status indicators
- Case detail view
- Start analysis button
- Report editor access

### 3.3. Report Editor

Component: `components/ReportEditor.tsx`

Features to implement:

- View/edit assessment report
- View competency analysis results
- Export functionality

## 4. Service Layer

### 4.1. Supabase Client

File: `services/supabaseClient.ts`

### 4.2. Assessment Case Service

File: `services/assessmentCaseService.ts`

Functions to implement:

- `createCase` - Create a new assessment case
- `uploadFiles` - Upload media and document files
- `startAnalysis` - Start the AI analysis process
- `fetchCase` - Fetch case details
- `updateReport` - Update assessment report

## 5. Type Definitions

### 5.1. Backend Types

File: `supabase/functions/_utils/types.ts`

DTOs to define:

- `Case` - Case data transfer object
- `CaseMedia` - Case media DTO
- `CaseDocument` - Case document DTO
- `CompetencyRubric` - Competency rubric DTO
- `Indicator` - Indicator DTO
- `CompetencyAgentResultDto` - Competency analysis result DTO
- `AssessmentReportDto` - Assessment report DTO

### 5.2. Frontend Types

File: `types.ts`

Interfaces to define:

- `Case` - Case interface
- `CaseMedia` - Case media interface
- `CaseDocument` - Case document interface
- `AssessmentReport` - Assessment report interface
- `CompetencyAnalysisResult` - Competency analysis result interface
- `UserProfile` - User profile interface

## 6. Implementation Steps

### Phase 1: Database & Backend

1. Create database tables based on schema
2. Implement Supabase RLS policies
3. Create Edge Function for assessment agent
4. Implement utility functions
5. Implement Gemini utility functions

### Phase 2: Frontend

1. Create case creation modal
2. Implement dashboard view
3. Create report editor
4. Implement service layer

### Phase 3: Integration & Testing

1. Integrate frontend with backend
2. Test end-to-end workflow
3. Optimize performance
4. Add error handling

## 7. Security Considerations

- All database queries scoped by organization_id
- Row Level Security policies enforced
- Authentication through Supabase Auth
- Secure API key handling for Gemini

## 8. Performance Considerations

- Asynchronous processing for AI operations
- Caching of rubric data
- Efficient database queries
- Proper status polling in frontend
