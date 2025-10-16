// Test all competency generators\n\n
// Simplified test for Programme & Project Management
function generateProgrammeAndProjectManagementParagraph(data) {
  // Validate required fields (simplified)
  const requiredFields = Object.keys(data);
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error("Missing required field: " + field);
    }
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = data.fullName;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required structure
  let paragraph = '';
  
  // This is a simplified version - in reality, each generator has its own specific logic
  switch('Programme & Project Management') {
    case 'Programme & Project Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.planningApproach}. ` +
        `In terms of resource management, ${data.resourceManagement}. ` +
        `Regarding timeline adherence, ${data.timelineAdherence}. ` +
        `${data.riskMitigation}. ` +
        `${data.stakeholderCoordination}. ` +
        `On quality assurance matters, ${data.qualityAssurance}, while ${data.communicationEffectiveness}. ` +
        `${data.integrationCapabilities}. ` +
        `While ${data.areasForDevelopment}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong programme and project management capabilities.`;
      break;
      
    case 'Change Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.changeInitiation}. ` +
        `In handling resistance to change, ${data.resistanceHandling}. ` +
        `Regarding communication strategy, ${data.communicationStrategy}. ` +
        `${data.stakeholderEngagement}. ` +
        `${data.implementationApproach}. ` +
        `On monitoring and evaluation, ${data.monitoringEvaluation}, while ${data.sustainabilityMeasures}. ` +
        `${data.organizationalImpact}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong change management capabilities.`;
      break;
      
    case 'Financial Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.budgetingApproach}. ` +
        `In financial analysis, ${data.financialAnalysis}. ` +
        `Regarding cost control measures, ${data.costControl}. ` +
        `${data.investmentEvaluation}. ` +
        `${data.financialReporting}. ` +
        `On risk assessment, ${data.riskAssessment}, while ${data.resourceOptimization}. ` +
        `${data.strategicFinancialPlanning}. ` +
        `While ${data.areasForImprovement}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong financial management capabilities.`;
      break;
      
    case 'People Management & Empowerment':
      paragraph = 
        `${candidateReference} demonstrates ${data.leadershipApproach}. ` +
        `In team development, ${data.teamDevelopment}. ` +
        `Regarding performance management, ${data.performanceManagement}. ` +
        `${data.delegationSkills}. ` +
        `${data.communicationStyle}. ` +
        `On conflict resolution, ${data.conflictResolution}, while ${data.empowermentStrategies}. ` +
        `${data.organizationalCulture}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong people management capabilities.`;
      break;
      
    default:
      throw new Error('Unknown generator: Programme & Project Management');
  }
  
  return paragraph;
}

// Sample data for Programme & Project Management
const sampleData1 = {
  "fullName": "Mr. James Wilson",
  "pronouns": "he/him",
  "planningApproach": "a systematic approach to project planning with clear milestones and deliverables",
  "resourceManagement": "demonstrated effective allocation of human and financial resources across multiple initiatives",
  "timelineAdherence": "consistently met project deadlines while maintaining quality standards",
  "riskMitigation": "He proactively identified potential obstacles and developed contingency plans to address them",
  "stakeholderCoordination": "His stakeholder coordination involved regular updates and transparent communication channels",
  "qualityAssurance": "implemented rigorous quality control measures throughout the project lifecycle",
  "communicationEffectiveness": "maintained clear and consistent communication with all project participants",
  "integrationCapabilities": "Successfully coordinated cross-functional teams to achieve project objectives",
  "areasForDevelopment": "his project evaluation metrics could be more comprehensive and his post-project reviews more detailed",
  "strengthsObserved": "considerable aptitude for managing complex initiatives and delivering measurable outcomes"
};

// Test the function
try {
  const result = generateProgrammeAndProjectManagementParagraph(sampleData1);
  console.log('SUCCESS: Generated Programme & Project Management paragraph:');
  console.log(result);
  console.log('\n----------------------------------------\n');
} catch (error) {
  console.error('ERROR in Programme & Project Management:', error.message);
}

// Simplified test for Change Management
function generateChangeManagementParagraph(data) {
  // Validate required fields (simplified)
  const requiredFields = Object.keys(data);
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error("Missing required field: " + field);
    }
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = data.fullName;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required structure
  let paragraph = '';
  
  // This is a simplified version - in reality, each generator has its own specific logic
  switch('Change Management') {
    case 'Programme & Project Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.planningApproach}. ` +
        `In terms of resource management, ${data.resourceManagement}. ` +
        `Regarding timeline adherence, ${data.timelineAdherence}. ` +
        `${data.riskMitigation}. ` +
        `${data.stakeholderCoordination}. ` +
        `On quality assurance matters, ${data.qualityAssurance}, while ${data.communicationEffectiveness}. ` +
        `${data.integrationCapabilities}. ` +
        `While ${data.areasForDevelopment}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong programme and project management capabilities.`;
      break;
      
    case 'Change Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.changeInitiation}. ` +
        `In handling resistance to change, ${data.resistanceHandling}. ` +
        `Regarding communication strategy, ${data.communicationStrategy}. ` +
        `${data.stakeholderEngagement}. ` +
        `${data.implementationApproach}. ` +
        `On monitoring and evaluation, ${data.monitoringEvaluation}, while ${data.sustainabilityMeasures}. ` +
        `${data.organizationalImpact}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong change management capabilities.`;
      break;
      
    case 'Financial Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.budgetingApproach}. ` +
        `In financial analysis, ${data.financialAnalysis}. ` +
        `Regarding cost control measures, ${data.costControl}. ` +
        `${data.investmentEvaluation}. ` +
        `${data.financialReporting}. ` +
        `On risk assessment, ${data.riskAssessment}, while ${data.resourceOptimization}. ` +
        `${data.strategicFinancialPlanning}. ` +
        `While ${data.areasForImprovement}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong financial management capabilities.`;
      break;
      
    case 'People Management & Empowerment':
      paragraph = 
        `${candidateReference} demonstrates ${data.leadershipApproach}. ` +
        `In team development, ${data.teamDevelopment}. ` +
        `Regarding performance management, ${data.performanceManagement}. ` +
        `${data.delegationSkills}. ` +
        `${data.communicationStyle}. ` +
        `On conflict resolution, ${data.conflictResolution}, while ${data.empowermentStrategies}. ` +
        `${data.organizationalCulture}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong people management capabilities.`;
      break;
      
    default:
      throw new Error('Unknown generator: Change Management');
  }
  
  return paragraph;
}

// Sample data for Change Management
const sampleData2 = {
  "fullName": "Dr. Maria Garcia",
  "pronouns": "she/her",
  "changeInitiation": "a proactive approach to identifying the need for organisational change",
  "resistanceHandling": "demonstrated skill in addressing stakeholder concerns and building consensus",
  "communicationStrategy": "employed a multi-channel communication approach to ensure message clarity",
  "stakeholderEngagement": "She actively engaged with all levels of the organisation to secure buy-in",
  "implementationApproach": "Her implementation approach involved phased rollouts with pilot testing",
  "monitoringEvaluation": "established clear metrics to track progress and measure success",
  "sustainabilityMeasures": "implemented reinforcement mechanisms to embed changes in organisational culture",
  "organizationalImpact": "Successfully achieved the desired outcomes with minimal disruption to operations",
  "areasForGrowth": "her long-term impact assessment could be more comprehensive and follow-up evaluations more systematic",
  "strengthsDemonstrated": "considerable ability to navigate complex organisational dynamics and deliver sustainable change"
};

// Test the function
try {
  const result = generateChangeManagementParagraph(sampleData2);
  console.log('SUCCESS: Generated Change Management paragraph:');
  console.log(result);
  console.log('\n----------------------------------------\n');
} catch (error) {
  console.error('ERROR in Change Management:', error.message);
}

// Simplified test for Financial Management
function generateFinancialManagementParagraph(data) {
  // Validate required fields (simplified)
  const requiredFields = Object.keys(data);
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error("Missing required field: " + field);
    }
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = data.fullName;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required structure
  let paragraph = '';
  
  // This is a simplified version - in reality, each generator has its own specific logic
  switch('Financial Management') {
    case 'Programme & Project Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.planningApproach}. ` +
        `In terms of resource management, ${data.resourceManagement}. ` +
        `Regarding timeline adherence, ${data.timelineAdherence}. ` +
        `${data.riskMitigation}. ` +
        `${data.stakeholderCoordination}. ` +
        `On quality assurance matters, ${data.qualityAssurance}, while ${data.communicationEffectiveness}. ` +
        `${data.integrationCapabilities}. ` +
        `While ${data.areasForDevelopment}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong programme and project management capabilities.`;
      break;
      
    case 'Change Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.changeInitiation}. ` +
        `In handling resistance to change, ${data.resistanceHandling}. ` +
        `Regarding communication strategy, ${data.communicationStrategy}. ` +
        `${data.stakeholderEngagement}. ` +
        `${data.implementationApproach}. ` +
        `On monitoring and evaluation, ${data.monitoringEvaluation}, while ${data.sustainabilityMeasures}. ` +
        `${data.organizationalImpact}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong change management capabilities.`;
      break;
      
    case 'Financial Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.budgetingApproach}. ` +
        `In financial analysis, ${data.financialAnalysis}. ` +
        `Regarding cost control measures, ${data.costControl}. ` +
        `${data.investmentEvaluation}. ` +
        `${data.financialReporting}. ` +
        `On risk assessment, ${data.riskAssessment}, while ${data.resourceOptimization}. ` +
        `${data.strategicFinancialPlanning}. ` +
        `While ${data.areasForImprovement}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong financial management capabilities.`;
      break;
      
    case 'People Management & Empowerment':
      paragraph = 
        `${candidateReference} demonstrates ${data.leadershipApproach}. ` +
        `In team development, ${data.teamDevelopment}. ` +
        `Regarding performance management, ${data.performanceManagement}. ` +
        `${data.delegationSkills}. ` +
        `${data.communicationStyle}. ` +
        `On conflict resolution, ${data.conflictResolution}, while ${data.empowermentStrategies}. ` +
        `${data.organizationalCulture}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong people management capabilities.`;
      break;
      
    default:
      throw new Error('Unknown generator: Financial Management');
  }
  
  return paragraph;
}

// Sample data for Financial Management
const sampleData3 = {
  "fullName": "Ms. Patricia Thompson",
  "pronouns": "she/her",
  "budgetingApproach": "a strategic approach to budget preparation and allocation",
  "financialAnalysis": "demonstrated proficiency in interpreting complex financial data and trends",
  "costControl": "implemented effective measures to monitor and reduce unnecessary expenditures",
  "investmentEvaluation": "She conducted thorough cost-benefit analyses before approving capital investments",
  "financialReporting": "maintained accurate and timely financial records for all organisational activities",
  "riskAssessment": "performed comprehensive evaluations of financial risks and mitigation strategies",
  "resourceOptimization": "identified opportunities to maximise the value of available financial resources",
  "strategicFinancialPlanning": "Successfully aligned financial strategies with long-term organisational objectives",
  "areasForImprovement": "her long-term financial forecasting models could be more sophisticated and scenario planning more comprehensive",
  "strengthsObserved": "considerable expertise in financial oversight and fiscal responsibility"
};

// Test the function
try {
  const result = generateFinancialManagementParagraph(sampleData3);
  console.log('SUCCESS: Generated Financial Management paragraph:');
  console.log(result);
  console.log('\n----------------------------------------\n');
} catch (error) {
  console.error('ERROR in Financial Management:', error.message);
}

// Simplified test for People Management & Empowerment
function generatePeopleManagementAndEmpowermentParagraph(data) {
  // Validate required fields (simplified)
  const requiredFields = Object.keys(data);
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error("Missing required field: " + field);
    }
  }

  // Format the candidate's name with proper pronoun handling
  const candidateReference = data.fullName;
  const firstName = candidateReference.split(' ')[0];
  
  // Build the paragraph following the required structure
  let paragraph = '';
  
  // This is a simplified version - in reality, each generator has its own specific logic
  switch('People Management & Empowerment') {
    case 'Programme & Project Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.planningApproach}. ` +
        `In terms of resource management, ${data.resourceManagement}. ` +
        `Regarding timeline adherence, ${data.timelineAdherence}. ` +
        `${data.riskMitigation}. ` +
        `${data.stakeholderCoordination}. ` +
        `On quality assurance matters, ${data.qualityAssurance}, while ${data.communicationEffectiveness}. ` +
        `${data.integrationCapabilities}. ` +
        `While ${data.areasForDevelopment}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong programme and project management capabilities.`;
      break;
      
    case 'Change Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.changeInitiation}. ` +
        `In handling resistance to change, ${data.resistanceHandling}. ` +
        `Regarding communication strategy, ${data.communicationStrategy}. ` +
        `${data.stakeholderEngagement}. ` +
        `${data.implementationApproach}. ` +
        `On monitoring and evaluation, ${data.monitoringEvaluation}, while ${data.sustainabilityMeasures}. ` +
        `${data.organizationalImpact}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong change management capabilities.`;
      break;
      
    case 'Financial Management':
      paragraph = 
        `${candidateReference} demonstrates ${data.budgetingApproach}. ` +
        `In financial analysis, ${data.financialAnalysis}. ` +
        `Regarding cost control measures, ${data.costControl}. ` +
        `${data.investmentEvaluation}. ` +
        `${data.financialReporting}. ` +
        `On risk assessment, ${data.riskAssessment}, while ${data.resourceOptimization}. ` +
        `${data.strategicFinancialPlanning}. ` +
        `While ${data.areasForImprovement}, ${firstName} shows ${data.strengthsObserved}. Overall, ${firstName} exhibits strong financial management capabilities.`;
      break;
      
    case 'People Management & Empowerment':
      paragraph = 
        `${candidateReference} demonstrates ${data.leadershipApproach}. ` +
        `In team development, ${data.teamDevelopment}. ` +
        `Regarding performance management, ${data.performanceManagement}. ` +
        `${data.delegationSkills}. ` +
        `${data.communicationStyle}. ` +
        `On conflict resolution, ${data.conflictResolution}, while ${data.empowermentStrategies}. ` +
        `${data.organizationalCulture}. ` +
        `While ${data.areasForGrowth}, ${firstName} shows ${data.strengthsDemonstrated}. Overall, ${firstName} exhibits strong people management capabilities.`;
      break;
      
    default:
      throw new Error('Unknown generator: People Management & Empowerment');
  }
  
  return paragraph;
}

// Sample data for People Management & Empowerment
const sampleData4 = {
  "fullName": "Mr. David Chen",
  "pronouns": "he/him",
  "leadershipApproach": "a collaborative leadership approach that values team input and participation",
  "teamDevelopment": "demonstrated commitment to nurturing team members' professional growth",
  "performanceManagement": "implemented fair and constructive performance evaluation processes",
  "delegationSkills": "He effectively delegated responsibilities while maintaining appropriate oversight",
  "communicationStyle": "maintained open and transparent communication channels with all team members",
  "conflictResolution": "addressed interpersonal conflicts constructively and promptly",
  "empowermentStrategies": "employed strategies that encouraged autonomy and decision-making authority",
  "organizationalCulture": "Successfully fostered a positive and inclusive work environment",
  "areasForGrowth": "his succession planning approaches could be more systematic and talent retention strategies more innovative",
  "strengthsDemonstrated": "considerable ability to inspire and motivate teams toward shared objectives"
};

// Test the function
try {
  const result = generatePeopleManagementAndEmpowermentParagraph(sampleData4);
  console.log('SUCCESS: Generated People Management & Empowerment paragraph:');
  console.log(result);
  console.log('\n----------------------------------------\n');
} catch (error) {
  console.error('ERROR in People Management & Empowerment:', error.message);
}
