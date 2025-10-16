// supabase/functions/_utils/strategic_capability_generator.ts

import { CandidateStrategicData } from './types.ts';

/**
 * Generates a DPSA SMS Strategic Capability & Leadership paragraph based on candidate assessment data
 * @param data - Candidate assessment data
 * @returns Formatted paragraph evaluating strategic capability and leadership
 */
export function generateStrategicCapabilityParagraph(data: CandidateStrategicData): string {
  // Validate required fields
  if (!data.fullName || !data.pronouns || !data.primaryStyle || !data.initialAnalysis || 
      !data.rolePlayPerformance || !data.strategicThinking || !data.stakeholderEngagement ||
      !data.areasForImprovement || !data.positiveAspects || !data.innovationAndPracticality ||
      !data.currentCognitiveLevel || !data.potentialCognitiveLevel) {
    throw new Error("Missing required fields in candidate data");
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = `${data.fullName}`;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required 8-point structure
  const paragraph = 
    `${candidateReference} demonstrates a primary ${data.primaryStyle.name} style, which entails ${data.primaryStyle.definition.toLowerCase()}${data.secondaryStyle ? `; ${data.pronouns.split('/')[0]} secondary ${data.secondaryStyle.name} style further enhances ${data.pronouns.split('/')[0]} ability to ${data.secondaryStyle.definition.toLowerCase()}` : ''}. ` +
    `In the competency-based exercise, ${data.initialAnalysis}. ` +
    `During the role-play, ${data.rolePlayPerformance}. ` +
    `${data.strategicThinking}. ` +
    `${data.stakeholderEngagement}. ` +
    `While ${data.areasForImprovement}, ${data.positiveAspects}. ` +
    `${data.innovationAndPracticality}. ` +
    `${firstName}'s current cognitive processing level of ${data.currentCognitiveLevel.name} indicates ${data.currentCognitiveLevel.definition.toLowerCase()}, while ${data.pronouns.split('/')[0]} potential level of ${data.potentialCognitiveLevel.name} suggests ${data.potentialCognitiveLevel.definition.toLowerCase()}. ` +
    `Overall, ${firstName} demonstrates solid strategic capability and leadership potential, with ${data.primaryStyle.name.toLowerCase().includes('negotiative') ? 'well-developed negotiation and persuasion abilities' : 'strong strategic thinking capabilities'}, though ${data.pronouns.split('/')[0]} would benefit from developing ${data.areasForImprovement.toLowerCase().includes('risk') ? 'more robust risk assessment frameworks' : 'more comprehensive analytical approaches'} to operate effectively at higher strategic levels.`;
  
  return paragraph;
}

/**
 * Validates the candidate data structure
 * @param data - Candidate assessment data
 * @returns True if valid, throws error if invalid
 */
export function validateCandidateData(data: any): data is CandidateStrategicData {
  const requiredFields = [
    'fullName', 'pronouns', 'initialAnalysis', 'rolePlayPerformance', 
    'strategicThinking', 'stakeholderEngagement', 'areasForImprovement', 
    'positiveAspects', 'innovationAndPracticality'
  ];
  
  for (const field of requiredFields) {
    if (!data[field] || typeof data[field] !== 'string') {
      throw new Error(`Missing or invalid required field: ${field}`);
    }
  }
  
  // Validate nested objects
  if (!data.primaryStyle || !data.primaryStyle.name || !data.primaryStyle.definition) {
    throw new Error("Missing or invalid primaryStyle data");
  }
  
  if (data.secondaryStyle && (!data.secondaryStyle.name || !data.secondaryStyle.definition)) {
    throw new Error("Invalid secondaryStyle data");
  }
  
  if (!data.currentCognitiveLevel || !data.currentCognitiveLevel.name || !data.currentCognitiveLevel.definition) {
    throw new Error("Missing or invalid currentCognitiveLevel data");
  }
  
  if (!data.potentialCognitiveLevel || !data.potentialCognitiveLevel.name || !data.potentialCognitiveLevel.definition) {
    throw new Error("Missing or invalid potentialCognitiveLevel data");
  }
  
  return true;
}

/**
 * Example usage of the generator function
 */
export function exampleUsage(): string {
  const sampleData: CandidateStrategicData = {
    fullName: "Ms. Sarah Johnson",
    pronouns: "she/her",
    primaryStyle: {
      name: "Negotiative Leadership",
      definition: "Motivates using incentives and persuasion, negotiates arrangements, skilled in image management, may adjust approach or use unconventional methods"
    },
    secondaryStyle: {
      name: "Consultative Leadership",
      definition: "Seeks input from others, builds consensus, values collaboration in decision-making"
    },
    initialAnalysis: "identified key issues such as budget constraints, staff retention, and service delivery challenges with a comprehensive understanding, though her analysis could have been more thorough in addressing potential risks",
    rolePlayPerformance: "her performance was adaptive and clear as she effectively communicated strategic initiatives and demonstrated flexibility when faced with unexpected challenges",
    strategicThinking: "She successfully capitalized on technology modernization and partnership opportunities, developing coherent strategic goals aligned with departmental objectives",
    stakeholderEngagement: "Her approach to stakeholder engagement emphasized community consultation through public forums, with structured proposals for labor union involvement and mentioned collaboration with provincial departments",
    areasForImprovement: "she could have provided more specific metrics for success and lacked detail on risk mitigation strategies, with her analysis not fully addressing intergovernmental coordination challenges",
    positiveAspects: "despite these limitations, a systematic planning approach was evident, and she clearly communicated complex initiatives during the role-play",
    innovationAndPracticality: "Although her plans showed moderate rather than breakthrough innovation, they featured practical implementation strategies likely to yield measurable improvements",
    currentCognitiveLevel: {
      name: "Tactical Strategy",
      definition: "comfortable with planning, budgeting, improving functional systems over 1-3 years in management or professional roles"
    },
    potentialCognitiveLevel: {
      name: "Parallel Processing",
      definition: "capacity for handling complex, vague, interactive, and dynamic systems over 5 years, including formulating broad strategy and integrating systems"
    }
  };
  
  try {
    validateCandidateData(sampleData);
    const paragraph = generateStrategicCapabilityParagraph(sampleData);
    return paragraph;
  } catch (error) {
    console.error("Error generating paragraph:", error);
    return `Error: ${error.message}`;
  }
}