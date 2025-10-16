// test_strategic_generator.ts

import { CandidateStrategicData } from './supabase/functions/_utils/types.ts';
import { generateStrategicCapabilityParagraph, validateCandidateData, exampleUsage } from './supabase/functions/_utils/strategic_capability_generator.ts';

// Test with the example data
console.log("Testing Strategic Capability Paragraph Generator...\n");

try {
  const paragraph = exampleUsage();
  console.log("Generated Paragraph:");
  console.log("===================");
  console.log(paragraph);
  console.log("\n===================\n");
  
  // Test validation with valid data
  const sampleData: CandidateStrategicData = {
    fullName: "Mr. John Smith",
    pronouns: "he/him",
    primaryStyle: {
      name: "Innovative Leadership",
      definition: "Focuses on creativity and new approaches, encourages experimentation and risk-taking"
    },
    secondaryStyle: {
      name: "Collaborative Leadership",
      definition: "Emphasizes teamwork and collective decision-making"
    },
    initialAnalysis: "demonstrated a clear understanding of organizational challenges and opportunities",
    rolePlayPerformance: "exhibited strong communication skills and adaptability in challenging scenarios",
    strategicThinking: "Effectively identified key strategic priorities and developed actionable plans",
    stakeholderEngagement: "Proposed comprehensive engagement strategies for various stakeholder groups",
    areasForImprovement: "could benefit from more detailed implementation timelines and resource allocation",
    positiveAspects: "nevertheless showed excellent problem-solving abilities and creative thinking",
    innovationAndPracticality: "Presented innovative solutions with realistic implementation approaches",
    currentCognitiveLevel: {
      name: "Strategic Planning",
      definition: "capable of developing strategies over 3-5 years with moderate complexity"
    },
    potentialCognitiveLevel: {
      name: "Systems Integration",
      definition: "able to integrate multiple complex systems and manage enterprise-wide transformations"
    }
  };
  
  console.log("Testing validation with custom data...");
  validateCandidateData(sampleData);
  console.log("Validation passed!\n");
  
  const customParagraph = generateStrategicCapabilityParagraph(sampleData);
  console.log("Custom Generated Paragraph:");
  console.log("===========================");
  console.log(customParagraph);
  console.log("\n===========================\n");
  
} catch (error) {
  console.error("Test failed with error:", error);
}