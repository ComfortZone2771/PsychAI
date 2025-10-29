// types.ts

export type AppView = 'overview' | 'assessment' | 'profile';

export enum CaseStatus {
    Intake = 'Intake',
    QueuedForProcessing = 'QueuedForProcessing',
    Processing = 'Processing',
    PreprocessingComplete = 'PreprocessingComplete',
    PsychometricAnalysisComplete = 'PsychometricAnalysisComplete',
    ConsolidatingResults = 'ConsolidatingResults',
    ReportDrafted = 'ReportDrafted',
    Completed = 'Completed',
    Submitted = 'Submitted',
    Error = 'Error',
}

export interface CaseMedia {
    id: string;
    created_at: string;
    case_id: string;
    organization_id: string;
    file_name: string;
    mime_type: string;
    storage_path: string;
    status: string;
    transcript_json?: { content: string; };
}

export interface CaseDocument {
    id: string;
    created_at: string;
    case_id: string;
    organization_id: string;
    file_name: string;
    mime_type: string;
    storage_path: string;
    status: string;
    extracted_text?: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  case_id: string;
  organization_id: string;
  chunk_text: string;
  chunk_index: number;
  embedding?: number[]; // Vector embedding from Gemini
  created_at: string;
}

export interface AssessmentReport {
    id: string;
    case_id: string;
    status: string;
    overall_report_summary?: string;
    strengths_bullets?: string[];
    development_bullets?: string[];
    quill_content_delta_json?: any;
    strategic_capability_score?: number;
    strategic_capability_detailed_narrative?: string;
    programme_project_management_score?: number;
    programme_project_management_detailed_narrative?: string;
    change_management_score?: number;
    change_management_detailed_narrative?: string;
    financial_management_score?: number;
    financial_management_detailed_narrative?: string;
    people_management_score?: number;
    people_management_detailed_narrative?: string;
}

export interface EvidenceSnippet {
    source: string;
    text: string;
}

export interface IndicatorScore {
    indicator_name: string;
    score: number;
    rationale: string;
    evaluation?: string;
}

export interface CompetencyAnalysisResult {
    id: string;
    case_id: string;
    organization_id: string;
    competency_name: string;
    ConciseSummary: string;
    DetailedNarrative: string;
    EvidenceSnippets: EvidenceSnippet[];
    IndicatorScores: IndicatorScore[];
    FinalScore: number;
    indicator_scores?: IndicatorScore[]; // Add this to match the Supabase query structure
}

export interface Case {
    id: string;
    created_at: string;
    last_updated_at: string;
    user_id: string;
    created_by_id?: string;
    organization_id: string;
    status: CaseStatus;
    candidate_name: string;
    candidate_pronoun: string;
    company: string;
    title: string;
    description: string;
    cpp_score: string;
    primary_opp_style: string;
    secondary_opp_styles: string[];
    opp_team_roles: string[];
    cpp_problem_solving_styles: string[];
    opp_persuasiveness: string;
    opp_pragmatism: string;
    opp_optimism: string;
    opp_attention_to_detail: string;
    opp_rule_abiding: string;
    additional_observations?: string;
    cpp_complexity_insight: string;
    thinking_style_notes: string;
    coping_style_notes: string;
    learning_potential: string;
    overall_psychometric_score?: number;
    media: CaseMedia[];
    documents: CaseDocument[];
    assessment_report?: AssessmentReport;
    competency_analysis_results?: CompetencyAnalysisResult[];
    dpsa_scoring_results?: DpsaScoringResult[];
}

export interface UserProfile {
    id: string;
    updated_at: string;
    username: string;
    full_name?: string;
    first_name?: string;
    surname?: string;
    avatar_url?: string;
    website?: string;
    organization_id: string;
    location?: string;
    bio?: string;
    phone?: string;
}

export interface DpsaScoringResult {
  id: string;
  case_id: string;
  competency_name: string;
  task_id: number;
  raw_score: number;
  dpsa_score: number;
  scoring_details_json: Array<{
    indicator: string;
    rawScore: number;
    weight: number;
    weightedScore: number;
  }>;
  created_at: string;
  last_updated_at: string;
}

/**
 * Interface for candidate data required to generate Strategic Capability & Leadership paragraph
 */
export interface CandidateStrategicData {
  // Candidate Details
  fullName: string;
  pronouns: string;
  
  // OPP Leadership Styles
  primaryStyle: {
    name: string;
    definition: string;
  };
  secondaryStyle?: {
    name: string;
    definition: string;
  };
  
  // Behavioural Assessment Evidence
  initialAnalysis: string;
  rolePlayPerformance: string;
  strategicThinking: string;
  stakeholderEngagement: string;
  areasForImprovement: string;
  positiveAspects: string;
  innovationAndPracticality: string;
  
  // CPP Results
  currentCognitiveLevel: {
    name: string;
    definition: string;
  };
  potentialCognitiveLevel: {
    name: string;
    definition: string;
  };
}
