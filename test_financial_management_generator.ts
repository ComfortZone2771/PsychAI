// test_financial_management_generator.ts

import { 
  generateFinancialManagementParagraph, 
  validateFinancialManagementData,
  exampleUsage 
} from './supabase/functions/_utils/financial_management_generator.ts';

console.log("Testing Financial Management Generator");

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
  fullName: "Ms. Jennifer Adams",
  pronouns: "she/her",
  budgetingApproach: "a strategic approach to budget formulation and execution with clear alignment to organisational priorities",
  financialAnalysis: "demonstrated advanced capability in interpreting complex financial statements and performance indicators",
  costControl: "implemented rigorous cost control measures while maintaining service quality standards",
  investmentEvaluation: "She conducted thorough feasibility studies before approving significant capital expenditures",
  financialReporting: "maintained accurate and timely financial records in compliance with regulatory requirements",
  riskAssessment: "performed comprehensive financial risk assessments and developed appropriate mitigation strategies",
  resourceOptimization: "identified opportunities to maximise value from available financial resources",
  strategicFinancialPlanning: "Successfully developed long-term financial strategies aligned with organisational objectives",
  areasForImprovement: "her financial forecasting models could be more sophisticated and scenario planning more comprehensive",
  strengthsObserved: "considerable expertise in financial governance and fiscal responsibility"
};

try {
  validateFinancialManagementData(customData);
  const result = generateFinancialManagementParagraph(customData);
  console.log("Custom Data Result:");
  console.log(result);
} catch (error) {
  console.error("Error with custom data:", error.message);
}

console.log("\n=== Validation Test (Missing Field) ===");
const incompleteData: any = {
  fullName: "Ms. Jennifer Adams",
  pronouns: "she/her",
  budgetingApproach: "a strategic approach to budget formulation and execution with clear alignment to organisational priorities",
  financialAnalysis: "demonstrated advanced capability in interpreting complex financial statements and performance indicators",
  costControl: "implemented rigorous cost control measures while maintaining service quality standards",
  investmentEvaluation: "She conducted thorough feasibility studies before approving significant capital expenditures",
  financialReporting: "maintained accurate and timely financial records in compliance with regulatory requirements",
  riskAssessment: "performed comprehensive financial risk assessments and developed appropriate mitigation strategies",
  resourceOptimization: "identified opportunities to maximise value from available financial resources",
  strategicFinancialPlanning: "Successfully developed long-term financial strategies aligned with organisational objectives",
  areasForImprovement: "her financial forecasting models could be more sophisticated and scenario planning more comprehensive"
  // Missing strengthsObserved field
};

try {
  validateFinancialManagementData(incompleteData);
  const result = generateFinancialManagementParagraph(incompleteData);
  console.log("Incomplete Data Result:");
  console.log(result);
} catch (error) {
  console.error("Expected error with incomplete data:", error.message);
}