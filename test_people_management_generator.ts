// test_people_management_generator.ts

import { 
  generatePeopleManagementParagraph, 
  validatePeopleManagementData,
  exampleUsage 
} from './supabase/functions/_utils/people_management_generator.ts';

console.log("Testing People Management Generator");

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
  fullName: "Mr. Michael Brown",
  pronouns: "he/him",
  leadershipApproach: "an inclusive leadership approach that values diversity of thought and encourages participation",
  teamDevelopment: "demonstrated commitment to nurturing team members' professional and personal growth",
  performanceManagement: "implemented fair and constructive performance management processes with regular feedback",
  delegationSkills: "He effectively delegated responsibilities while providing appropriate support and guidance",
  communicationStyle: "maintained open and transparent communication channels with all team members",
  conflictResolution: "addressed interpersonal conflicts constructively and facilitated positive outcomes",
  empowermentStrategies: "employed strategies that encouraged autonomy and decision-making authority",
  organizationalCulture: "Successfully fostered a positive and inclusive work environment that promoted collaboration",
  areasForGrowth: "his succession planning approaches could be more systematic and talent retention strategies more innovative",
  strengthsDemonstrated: "considerable ability to inspire and motivate teams toward shared objectives"
};

try {
  validatePeopleManagementData(customData);
  const result = generatePeopleManagementParagraph(customData);
  console.log("Custom Data Result:");
  console.log(result);
} catch (error) {
  console.error("Error with custom data:", error.message);
}

console.log("\n=== Validation Test (Missing Field) ===");
const incompleteData: any = {
  fullName: "Mr. Michael Brown",
  pronouns: "he/him",
  leadershipApproach: "an inclusive leadership approach that values diversity of thought and encourages participation",
  teamDevelopment: "demonstrated commitment to nurturing team members' professional and personal growth",
  performanceManagement: "implemented fair and constructive performance management processes with regular feedback",
  delegationSkills: "He effectively delegated responsibilities while providing appropriate support and guidance",
  communicationStyle: "maintained open and transparent communication channels with all team members",
  conflictResolution: "addressed interpersonal conflicts constructively and facilitated positive outcomes",
  empowermentStrategies: "employed strategies that encouraged autonomy and decision-making authority",
  organizationalCulture: "Successfully fostered a positive and inclusive work environment that promoted collaboration",
  areasForGrowth: "his succession planning approaches could be more systematic and talent retention strategies more innovative"
  // Missing strengthsDemonstrated field
};

try {
  validatePeopleManagementData(incompleteData);
  const result = generatePeopleManagementParagraph(incompleteData);
  console.log("Incomplete Data Result:");
  console.log(result);
} catch (error) {
  console.error("Expected error with incomplete data:", error.message);
}