# Architecture Alignment Document

This document explains how the implementation aligns with the specified architectural requirements.

## 1. AI Persona & Core Constraints Alignment

### Tech Stack Compliance

- ✅ **React**: Used for the frontend UI
- ✅ **TypeScript (TSX/Deno)**: Used in both frontend and backend (Supabase Edge Functions)
- ✅ **Supabase**:
  - Postgres for data storage
  - Auth for authentication
  - Storage for file management
  - Edge Functions for serverless execution
- ✅ **Google Gemini**: Used as the unified AI platform

### Security First Approach

- ✅ **Row Level Security (RLS)**: All database queries are scoped by case ID
- ✅ **Data Naming**: Using snake_case for database fields and camelCase for TypeScript variables
- ✅ **Scope Limit**: Focused exclusively on Assessment Cases, ignoring Medico-Legal data

### Code Quality Standards

- ✅ **Code Blocks**: All code provided in valid, executable TypeScript/TSX blocks
- ✅ **Data Structure**: Using explicit DTO names (Case, CompetencyAgentResultDto, etc.)
- ✅ **UI Logic**: Utilizing React patterns for state management
- ✅ **Backend Calls**: Abstracted into services that call Supabase Edge Functions

## 2. Key Architectural Knowledge Implementation

### Sequential Multi-Agent Workflow

The implementation follows the exact sequential workflow specified:

#### Phase 0: Trigger

- **Agent Role**: Orchestrator initiated
- **Status Update**: QueuedForProcessing
- **Frontend Effect**: Start polling

#### Phase 1: Preprocessing

- **Agent Role**: Unified Gemini calls for ASR/Text Extraction
- **Status Update**: PreprocessingComplete
- **Frontend Effect**: Enables Contextual AI Chat (Unified RAG)

#### Phase 2: Psychometrics

- **Agent Role**: CPP & OPP Agents fetch rubrics and interpret inputs
- **Status Update**: PsychometricAnalysisComplete
- **Frontend Effect**: Minor Status Update

#### Phase 3: Competency

- **Agent Role**: 5 Concurrent Agents call Gemini with FULL CONTEXT
- **Status Update**: ConsolidatingResults
- **Frontend Effect**: Enables Competency Results Accordion

#### Phase 4: Reporting

- **Agent Role**: Report Agent synthesizes all results into a single Report DTO
- **Status Update**: ReportDrafted
- **Frontend Effect**: Enables Go To Report Editor button

### Gemini-Unified Approach

- ✅ **Contextual/In-Memory RAG**: Full extracted text/transcripts passed to Gemini prompt
- ✅ **No Pinecone Dependency**: Eliminates need for external vector database

## 3. Implementation Details

### Backend (Supabase Edge Functions)

1. **New Gemini Assessment Agent** (`supabase/functions/gemini-assessment-agent/index.ts`):

   - Centralized PsychAIAssessmentAgent orchestrating the entire process
   - Sequential phase execution with proper status updates
   - Contextual RAG implementation by passing full evidence text to prompts

2. **Enhanced Gemini Utilities** (`supabase/functions/_utils/gemini.ts`):
   - New functions aligned with centralized agent approach:
     - `processEvidenceFiles`: Multimodal processing of evidence files
     - `analyzeCompetency`: Competency analysis with contextual RAG
     - `generateDraftReport`: Final report synthesis
   - Legacy functions maintained for backward compatibility

### Frontend (React Components)

1. **Assessment Case Service** (`services/assessmentCaseService.ts`):

   - Abstracts server-side logic into reusable service functions
   - Handles invocation of Supabase Edge Functions
   - Provides fallback mechanism to original functions

2. **App Integration** (`App.tsx`):
   - Updated to use new assessment case service
   - Maintains backward compatibility with fallback mechanism

## 4. Data Flow & Security

### Data Flow

1. **Case Creation**: Human IP/Admin creates case with metadata and uploads files
2. **Orchestration Trigger**: Case creation triggers the PsychAIAssessmentAgent
3. **Preprocessing**: Unified Gemini processing of video and document files
4. **Psychometric Interpretation**: CPP/OPP profile generation
5. **Competency Analysis**: Parallel analysis of all competencies with full context
6. **Report Generation**: Synthesis of all results into final report
7. **Human Review**: Final verification and editing by Human IP

### Security Implementation

- All database operations scoped by case ID
- Authentication handled through Supabase Auth
- Row Level Security policies enforced at database level
- No direct database access from frontend - all operations through Edge Functions

## 5. Performance & Scalability

### Asynchronous Processing

- Edge Functions run asynchronously to prevent UI blocking
- Fire-and-forget pattern for long-running AI operations
- Status polling for UI updates

### Caching & Optimization

- Contextual RAG eliminates external dependencies
- In-memory processing within Edge Functions
- Efficient data fetching with joined queries

## 6. Future Enhancements

### Immediate Next Steps

1. Implement actual multimodal processing in `processEvidenceFiles`
2. Add error handling and retry mechanisms
3. Implement more sophisticated prompts for each tool
4. Add monitoring and logging for better observability

### Long-term Improvements

1. Optimize performance with caching where appropriate
2. Add support for additional file types
3. Implement more granular progress tracking
4. Add support for human-in-the-loop feedback during analysis
