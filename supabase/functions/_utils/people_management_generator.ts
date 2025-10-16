// supabase/functions/_utils/people_management_generator.ts

import { CandidatePeopleManagementData } from './types.ts';

/**
 * Generates a DPSA SMS People Management & Empowerment paragraph based on candidate assessment data
 * @param data - Candidate assessment data
 * @returns Formatted paragraph evaluating people management & empowerment skills
 */
export function generatePeopleManagementParagraph(data: CandidatePeopleManagementData): string {
  // Validate required fields
  if (!data.fullName || !data.pronouns || !data.leadershipApproach || !data.teamDevelopment || 
      !data.performanceManagement || !data.delegationSkills || !data.communicationStyle ||
      !data.conflictResolution || !data.empowermentStrategies || !data.organizationalCulture ||
      !data.areasForGrowth || !data.strengthsDemonstrated) {
    throw new Error("Missing required fields in candidate data");
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = `${data.fullName}`;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required 8-point structure
  const paragraph = 
    `${candidateReference} demonstrates ${data.leadershipApproach}. ` +
    `In team development, ${data.teamDevelopment}. ` +
    `Regarding performance management, ${data.performanceManagement}. ` +
    `${data.delegationSkills}. ` +
    `${data.communicationStyle}. ` +
    `On conflict resolution, ${data.conflictResolution}, while ${data.empowermentStrategies}. ` +
    `${data.organizationalCulture}. ` +
    `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits ${data.leadershipApproach.toLowerCase().includes('collaborative') ? 'a collaborative leadership style' : 'strong people management capabilities'}, though would benefit from developing ${data.areasForGrowth.toLowerCase().includes('coaching') ? 'more advanced coaching and mentoring competencies' : 'enhanced talent development frameworks'} to operate effectively at higher organisational levels.`;
  
  return paragraph;
}

/**
 * Validates the candidate data structure
 * @param data - Candidate assessment data
 * @returns True if valid, throws error if invalid
 */
export function validatePeopleManagementData(data: any): data is CandidatePeopleManagementData {
  const requiredFields = [
    'fullName', 'pronouns', 'leadershipApproach', 'teamDevelopment', 
    'performanceManagement', 'delegationSkills', 'communicationStyle',
    'conflictResolution', 'empowermentStrategies', 'organizationalCulture',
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
  const sampleData: CandidatePeopleManagementData = {
    fullName: "Mr. David Chen",
    pronouns: "he/him",
    leadershipApproach: "a collaborative leadership approach that values team input and participation",
    teamDevelopment: "demonstrated commitment to nurturing team members' professional growth",
    performanceManagement: "implemented fair and constructive performance evaluation processes",
    delegationSkills: "He effectively delegated responsibilities while maintaining appropriate oversight",
    communicationStyle: "maintained open and transparent communication channels with all team members",
    conflictResolution: "addressed interpersonal conflicts constructively and promptly",
    empowermentStrategies: "employed strategies that encouraged autonomy and decision-making authority",
    organizationalCulture: "Successfully fostered a positive and inclusive work environment",
    areasForGrowth: "his succession planning approaches could be more systematic and talent retention strategies more innovative",
    strengthsDemonstrated: "considerable ability to inspire and motivate teams toward shared objectives"
  };
  
  try {
    validatePeopleManagementData(sampleData);
    const paragraph = generatePeopleManagementParagraph(sampleData);
    return paragraph;
  } catch (error) {
    console.error("Error generating paragraph:", error);
    return `Error: ${error.message}`;
  }
}