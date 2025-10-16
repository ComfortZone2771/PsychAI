// supabase/functions/_utils/programme_project_management_generator.ts

import { CandidateProgrammeProjectData } from './types.ts';

/**
 * Generates a DPSA SMS Programme & Project Management paragraph based on candidate assessment data
 * @param data - Candidate assessment data
 * @returns Formatted paragraph evaluating programme & project management skills
 */
export function generateProgrammeProjectManagementParagraph(data: CandidateProgrammeProjectData): string {
  // Validate required fields
  if (!data.fullName || !data.pronouns || !data.planningApproach || !data.resourceManagement || 
      !data.timelineAdherence || !data.riskMitigation || !data.stakeholderCoordination ||
      !data.qualityAssurance || !data.communicationEffectiveness || !data.integrationCapabilities ||
      !data.areasForDevelopment || !data.strengthsObserved) {
    throw new Error("Missing required fields in candidate data");
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = `${data.fullName}`;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required 8-point structure
  const paragraph = 
    `${candidateReference} demonstrates ${data.planningApproach}. ` +
    `In terms of resource management, ${data.resourceManagement}. ` +
    `Regarding timeline adherence, ${data.timelineAdherence}. ` +
    `${data.riskMitigation}. ` +
    `${data.stakeholderCoordination}. ` +
    `On quality assurance matters, ${data.qualityAssurance}, while ${data.communicationEffectiveness}. ` +
    `${data.integrationCapabilities}. ` +
    `While ${data.areasForDevelopment}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits ${data.planningApproach.toLowerCase().includes('systematic') ? 'a methodical approach to project execution' : 'strong project management capabilities'}, though would benefit from enhancing ${data.areasForDevelopment.toLowerCase().includes('risk') ? 'comprehensive risk management protocols' : 'holistic project oversight skills'} to operate effectively at higher organisational levels.`;
  
  return paragraph;
}

/**
 * Validates the candidate data structure
 * @param data - Candidate assessment data
 * @returns True if valid, throws error if invalid
 */
export function validateProgrammeProjectData(data: any): data is CandidateProgrammeProjectData {
  const requiredFields = [
    'fullName', 'pronouns', 'planningApproach', 'resourceManagement', 
    'timelineAdherence', 'riskMitigation', 'stakeholderCoordination',
    'qualityAssurance', 'communicationEffectiveness', 'integrationCapabilities',
    'areasForDevelopment', 'strengthsObserved'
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
  const sampleData: CandidateProgrammeProjectData = {
    fullName: "Mr. James Wilson",
    pronouns: "he/him",
    planningApproach: "a systematic approach to project planning with clear milestones and deliverables",
    resourceManagement: "demonstrated effective allocation of human and financial resources across multiple initiatives",
    timelineAdherence: "consistently met project deadlines while maintaining quality standards",
    riskMitigation: "He proactively identified potential obstacles and developed contingency plans to address them",
    stakeholderCoordination: "His stakeholder coordination involved regular updates and transparent communication channels",
    qualityAssurance: "implemented rigorous quality control measures throughout the project lifecycle",
    communicationEffectiveness: "maintained clear and consistent communication with all project participants",
    integrationCapabilities: "Successfully coordinated cross-functional teams to achieve project objectives",
    areasForDevelopment: "his project evaluation metrics could be more comprehensive and his post-project reviews more detailed",
    strengthsObserved: "considerable aptitude for managing complex initiatives and delivering measurable outcomes"
  };
  
  try {
    validateProgrammeProjectData(sampleData);
    const paragraph = generateProgrammeProjectManagementParagraph(sampleData);
    return paragraph;
  } catch (error) {
    console.error("Error generating paragraph:", error);
    return `Error: ${error.message}`;
  }
}