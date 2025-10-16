// test_change_management_generator.ts

import { 
  generateChangeManagementParagraph, 
  validateChangeManagementData,
  exampleUsage 
} from './supabase/functions/_utils/change_management_generator.ts';

console.log("Testing Change Management Generator");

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
  fullName: "Mr. Robert Williams",
  pronouns: "he/him",
  changeInitiation: "a systematic approach to identifying and initiating organisational change initiatives",
  resistanceHandling: "demonstrated expertise in diagnosing resistance sources and developing targeted interventions",
  communicationStrategy: "employed a multi-tiered communication approach to ensure consistent messaging",
  stakeholderEngagement: "He actively involved key stakeholders in change design and implementation processes",
  implementationApproach: "utilised a phased implementation strategy with clear success criteria and milestones",
  monitoringEvaluation: "established comprehensive dashboards to track change progress and impact",
  sustainabilityMeasures: "implemented reinforcement mechanisms to embed changes in organisational culture",
  organizationalImpact: "Successfully transformed organisational processes with minimal disruption to operations",
  areasForGrowth: "his long-term sustainability planning could be more robust and measurement frameworks more sophisticated",
  strengthsDemonstrated: "considerable ability to navigate complex change dynamics and deliver sustainable outcomes"
};

try {
  validateChangeManagementData(customData);
  const result = generateChangeManagementParagraph(customData);
  console.log("Custom Data Result:");
  console.log(result);
} catch (error) {
  console.error("Error with custom data:", error.message);
}

console.log("\n=== Validation Test (Missing Field) ===");
const incompleteData: any = {
  fullName: "Mr. Robert Williams",
  pronouns: "he/him",
  changeInitiation: "a systematic approach to identifying and initiating organisational change initiatives",
  resistanceHandling: "demonstrated expertise in diagnosing resistance sources and developing targeted interventions",
  communicationStrategy: "employed a multi-tiered communication approach to ensure consistent messaging",
  stakeholderEngagement: "He actively involved key stakeholders in change design and implementation processes",
  implementationApproach: "utilised a phased implementation strategy with clear success criteria and milestones",
  monitoringEvaluation: "established comprehensive dashboards to track change progress and impact",
  sustainabilityMeasures: "implemented reinforcement mechanisms to embed changes in organisational culture",
  organizationalImpact: "Successfully transformed organisational processes with minimal disruption to operations",
  areasForGrowth: "his long-term sustainability planning could be more robust and measurement frameworks more sophisticated"
  // Missing strengthsDemonstrated field
};

try {
  validateChangeManagementData(incompleteData);
  const result = generateChangeManagementParagraph(incompleteData);
  console.log("Incomplete Data Result:");
  console.log(result);
} catch (error) {
  console.error("Expected error with incomplete data:", error.message);
}