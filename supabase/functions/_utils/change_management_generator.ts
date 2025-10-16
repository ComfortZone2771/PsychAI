// supabase/functions/_utils/change_management_generator.ts

import { CandidateChangeManagementData } from './types.ts';

/**
 * Generates a DPSA SMS Change Management paragraph based on candidate assessment data
 * @param data - Candidate assessment data
 * @returns Formatted paragraph evaluating change management skills
 */
export function generateChangeManagementParagraph(data: CandidateChangeManagementData): string {
  // Validate required fields
  if (!data.fullName || !data.pronouns || !data.changeInitiation || !data.resistanceHandling || 
      !data.communicationStrategy || !data.stakeholderEngagement || !data.implementationApproach ||
      !data.monitoringEvaluation || !data.sustainabilityMeasures || !data.organizationalImpact ||
      !data.areasForGrowth || !data.strengthsDemonstrated) {
    throw new Error("Missing required fields in candidate data");
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = `${data.fullName}`;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required 8-point structure
  const paragraph = 
    `${candidateReference} demonstrates ${data.changeInitiation}. ` +
    `In handling resistance to change, ${data.resistanceHandling}. ` +
    `Regarding communication strategy, ${data.communicationStrategy}. ` +
    `${data.stakeholderEngagement}. ` +
    `${data.implementationApproach}. ` +
    `On monitoring and evaluation, ${data.monitoringEvaluation}, while ${data.sustainabilityMeasures}. ` +
    `${data.organizationalImpact}. ` +
    `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits ${data.changeInitiation.toLowerCase().includes('proactive') ? 'a proactive approach to organisational transformation' : 'strong change leadership capabilities'}, though would benefit from developing ${data.areasForGrowth.toLowerCase().includes('resistance') ? 'more sophisticated resistance management techniques' : 'enhanced change sustainability frameworks'} to operate effectively at higher organisational levels.`;
  
  return paragraph;
}

/**
 * Validates the candidate data structure
 * @param data - Candidate assessment data
 * @returns True if valid, throws error if invalid
 */
export function validateChangeManagementData(data: any): data is CandidateChangeManagementData {
  const requiredFields = [
    'fullName', 'pronouns', 'changeInitiation', 'resistanceHandling', 
    'communicationStrategy', 'stakeholderEngagement', 'implementationApproach',
    'monitoringEvaluation', 'sustainabilityMeasures', 'organizationalImpact',
    'areasForGrowth', 'strengthsDemonstrated'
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
  const sampleData: CandidateChangeManagementData = {
    fullName: "Dr. Maria Garcia",
    pronouns: "she/her",
    changeInitiation: "a proactive approach to identifying the need for organisational change",
    resistanceHandling: "demonstrated skill in addressing stakeholder concerns and building consensus",
    communicationStrategy: "employed a multi-channel communication approach to ensure message clarity",
    stakeholderEngagement: "She actively engaged with all levels of the organisation to secure buy-in",
    implementationApproach: "Her implementation approach involved phased rollouts with pilot testing",
    monitoringEvaluation: "established clear metrics to track progress and measure success",
    sustainabilityMeasures: "implemented reinforcement mechanisms to embed changes in organisational culture",
    organizationalImpact: "Successfully achieved the desired outcomes with minimal disruption to operations",
    areasForGrowth: "her long-term impact assessment could be more comprehensive and follow-up evaluations more systematic",
    strengthsDemonstrated: "considerable ability to navigate complex organisational dynamics and deliver sustainable change"
  };
  
  try {
    validateChangeManagementData(sampleData);
    const paragraph = generateChangeManagementParagraph(sampleData);
    return paragraph;
  } catch (error) {
    console.error("Error generating paragraph:", error);
    return `Error: ${error.message}`;
  }
}