// test_programme_project_generator.ts

import { 
  generateProgrammeProjectManagementParagraph, 
  validateProgrammeProjectData,
  exampleUsage 
} from './supabase/functions/_utils/programme_project_management_generator.ts';

console.log("Testing Programme & Project Management Generator");

// Test with the example data
console.log("\n=== Example Usage ===");
try {
  const exampleResult = exampleUsage();
  console.log("Example Result:");
  console.log(exampleResult);
} catch (error) {
  console.error("Error in example usage:", error.message);
}

// Test with custom data
console.log("\n=== Custom Data Test ===");
const customData = {
  fullName: "Dr. Amanda Roberts",
  pronouns: "she/her",
  planningApproach: "a comprehensive approach to project planning with detailed work breakdown structures",
  resourceManagement: "demonstrated exceptional skill in optimising resource allocation across competing priorities",
  timelineAdherence: "consistently delivered projects ahead of schedule through proactive milestone management",
  riskMitigation: "She developed robust risk registers and implemented early warning systems to address issues",
  stakeholderCoordination: "maintained strong relationships with all stakeholders through regular engagement sessions",
  qualityAssurance: "established rigorous quality checkpoints throughout the project lifecycle",
  communicationEffectiveness: "utilised tailored communication strategies for different stakeholder groups",
  integrationCapabilities: "Successfully coordinated multiple interdependent workstreams to achieve programme objectives",
  areasForDevelopment: "her benefits realisation tracking could be more systematic and post-project evaluations more thorough",
  strengthsObserved: "exceptional ability to manage complex multi-million pound programmes and deliver measurable value"
};

try {
  validateProgrammeProjectData(customData);
  const result = generateProgrammeProjectManagementParagraph(customData);
  console.log("Custom Data Result:");
  console.log(result);
} catch (error) {
  console.error("Error with custom data:", error.message);
}

console.log("\n=== Validation Test (Missing Field) ===");
const incompleteData: any = {
  fullName: "Dr. Amanda Roberts",
  pronouns: "she/her",
  // Missing planningApproach field
  resourceManagement: "demonstrated exceptional skill in optimising resource allocation across competing priorities",
  timelineAdherence: "consistently delivered projects ahead of schedule through proactive milestone management",
  riskMitigation: "She developed robust risk registers and implemented early warning systems to address issues",
  stakeholderCoordination: "maintained strong relationships with all stakeholders through regular engagement sessions",
  qualityAssurance: "established rigorous quality checkpoints throughout the project lifecycle",
  communicationEffectiveness: "utilised tailored communication strategies for different stakeholder groups",
  integrationCapabilities: "Successfully coordinated multiple interdependent workstreams to achieve programme objectives",
  areasForDevelopment: "her benefits realisation tracking could be more systematic and post-project evaluations more thorough",
  strengthsObserved: "exceptional ability to manage complex multi-million pound programmes and deliver measurable value"
};

try {
  validateProgrammeProjectData(incompleteData);
  const result = generateProgrammeProjectManagementParagraph(incompleteData);
  console.log("Incomplete Data Result:");
  console.log(result);
} catch (error) {
  console.error("Expected error with incomplete data:", error.message);
}