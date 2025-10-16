// supabase/functions/_utils/financial_management_generator.ts

import { CandidateFinancialManagementData } from './types.ts';

/**
 * Generates a DPSA SMS Financial Management paragraph based on candidate assessment data
 * @param data - Candidate assessment data
 * @returns Formatted paragraph evaluating financial management skills
 */
export function generateFinancialManagementParagraph(data: CandidateFinancialManagementData): string {
  // Validate required fields
  if (!data.fullName || !data.pronouns || !data.budgetingApproach || !data.financialAnalysis || 
      !data.costControl || !data.investmentEvaluation || !data.financialReporting ||
      !data.riskAssessment || !data.resourceOptimization || !data.strategicFinancialPlanning ||
      !data.areasForImprovement || !data.strengthsObserved) {
    throw new Error("Missing required fields in candidate data");
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = `${data.fullName}`;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required 8-point structure
  const paragraph = 
    `${candidateReference} demonstrates ${data.budgetingApproach}. ` +
    `In financial analysis, ${data.financialAnalysis}. ` +
    `Regarding cost control measures, ${data.costControl}. ` +
    `${data.investmentEvaluation}. ` +
    `${data.financialReporting}. ` +
    `On risk assessment, ${data.riskAssessment}, while ${data.resourceOptimization}. ` +
    `${data.strategicFinancialPlanning}. ` +
    `While ${data.areasForImprovement}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits ${data.budgetingApproach.toLowerCase().includes('strategic') ? 'a strategic approach to financial stewardship' : 'strong financial management capabilities'}, though would benefit from enhancing ${data.areasForImprovement.toLowerCase().includes('forecasting') ? 'predictive financial modelling techniques' : 'comprehensive financial governance frameworks'} to operate effectively at higher organisational levels.`;
  
  return paragraph;
}

/**
 * Validates the candidate data structure
 * @param data - Candidate assessment data
 * @returns True if valid, throws error if invalid
 */
export function validateFinancialManagementData(data: any): data is CandidateFinancialManagementData {
  const requiredFields = [
    'fullName', 'pronouns', 'budgetingApproach', 'financialAnalysis', 
    'costControl', 'investmentEvaluation', 'financialReporting',
    'riskAssessment', 'resourceOptimization', 'strategicFinancialPlanning',
    'areasForImprovement', 'strengthsObserved'
  ];
  
  for (const field of requiredFields) {
    if (!data[field] || typeof data[field] !== 'string') {
      throw new Error(`Missing or invalid required field: ${field}`);
    }
  }
  
  return true;
}

/**
 * Example usage of the generator function
 */
export function exampleUsage(): string {
  const sampleData: CandidateFinancialManagementData = {
    fullName: "Ms. Patricia Thompson",
    pronouns: "she/her",
    budgetingApproach: "a strategic approach to budget preparation and allocation",
    financialAnalysis: "demonstrated proficiency in interpreting complex financial data and trends",
    costControl: "implemented effective measures to monitor and reduce unnecessary expenditures",
    investmentEvaluation: "She conducted thorough cost-benefit analyses before approving capital investments",
    financialReporting: "maintained accurate and timely financial records for all organisational activities",
    riskAssessment: "performed comprehensive evaluations of financial risks and mitigation strategies",
    resourceOptimization: "identified opportunities to maximise the value of available financial resources",
    strategicFinancialPlanning: "Successfully aligned financial strategies with long-term organisational objectives",
    areasForImprovement: "her long-term financial forecasting models could be more sophisticated and scenario planning more comprehensive",
    strengthsObserved: "considerable expertise in financial oversight and fiscal responsibility"
  };
  
  try {
    validateFinancialManagementData(sampleData);
    const paragraph = generateFinancialManagementParagraph(sampleData);
    return paragraph;
  } catch (error) {
    console.error("Error generating paragraph:", error);
    return `Error: ${error.message}`;
  }
}