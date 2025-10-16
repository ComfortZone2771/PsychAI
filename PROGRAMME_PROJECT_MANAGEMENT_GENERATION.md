# Programme & Project Management Paragraph Generation

This document describes the implementation of the Programme & Project Management paragraph generator for DPSA SMS assessment reports.

## Overview

The Programme & Project Management generator creates structured evaluation paragraphs based on candidate assessment data. It follows a consistent 8-point structure to ensure comprehensive evaluation coverage.

## Required Data Fields

The generator requires the following fields in the [CandidateProgrammeProjectData](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/_utils/types.ts#L69-L82) interface:

1. `fullName` - Candidate's full name
2. `pronouns` - Candidate's preferred pronouns
3. `planningApproach` - Description of candidate's planning methodology
4. `resourceManagement` - Evidence of resource allocation skills
5. `timelineAdherence` - Information about meeting deadlines
6. `riskMitigation` - Details on risk identification and management
7. `stakeholderCoordination` - Stakeholder engagement approach
8. `qualityAssurance` - Quality control measures implementation
9. `communicationEffectiveness` - Communication strategy and execution
10. `integrationCapabilities` - Ability to coordinate multiple workstreams
11. `areasForDevelopment` - Areas where candidate could improve
12. `strengthsObserved` - Notable strengths demonstrated

## Usage

### Programmatic Usage

```typescript
import {
  generateProgrammeProjectManagementParagraph,
  validateProgrammeProjectData,
} from "./supabase/functions/_utils/programme_project_management_generator.ts";

const candidateData = {
  fullName: "Mr. James Wilson",
  pronouns: "he/him",
  planningApproach:
    "a systematic approach to project planning with clear milestones and deliverables",
  resourceManagement:
    "demonstrated effective allocation of human and financial resources across multiple initiatives",
  timelineAdherence:
    "consistently met project deadlines while maintaining quality standards",
  riskMitigation:
    "He proactively identified potential obstacles and developed contingency plans to address them",
  stakeholderCoordination:
    "His stakeholder coordination involved regular updates and transparent communication channels",
  qualityAssurance:
    "implemented rigorous quality control measures throughout the project lifecycle",
  communicationEffectiveness:
    "maintained clear and consistent communication with all project participants",
  integrationCapabilities:
    "Successfully coordinated cross-functional teams to achieve project objectives",
  areasForDevelopment:
    "his project evaluation metrics could be more comprehensive and his post-project reviews more detailed",
  strengthsObserved:
    "considerable aptitude for managing complex initiatives and delivering measurable outcomes",
};

try {
  validateProgrammeProjectData(candidateData);
  const paragraph = generateProgrammeProjectManagementParagraph(candidateData);
  console.log(paragraph);
} catch (error) {
  console.error("Error:", error.message);
}
```

### API Usage

The generator is exposed as a Supabase Edge Function:

```bash
curl -X POST 'https://your-supabase-project.functions.supabase.co/generate-programme-project-paragraph' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "candidateData": {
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
    }
  }'
```

## Generated Paragraph Structure

The generated paragraph follows this 8-point structure:

1. **Planning Approach** - Opening statement about candidate's planning methodology
2. **Resource Management** - Evidence of resource allocation skills
3. **Timeline Adherence** - Information about meeting deadlines
4. **Risk Mitigation** - Details on risk identification and management
5. **Stakeholder Coordination** - Stakeholder engagement approach
6. **Quality Assurance & Communication** - Combined statement about quality control and communication
7. **Integration Capabilities** - Ability to coordinate multiple workstreams
8. **Areas for Development & Strengths** - Concluding statement balancing improvement areas with demonstrated strengths

## Example Output

> Mr. James Wilson demonstrates a systematic approach to project planning with clear milestones and deliverables. In terms of resource management, demonstrated effective allocation of human and financial resources across multiple initiatives. Regarding timeline adherence, consistently met project deadlines while maintaining quality standards. He proactively identified potential obstacles and developed contingency plans to address them. His stakeholder coordination involved regular updates and transparent communication channels. On quality assurance matters, implemented rigorous quality control measures throughout the project lifecycle, while maintained clear and consistent communication with all project participants. Successfully coordinated cross-functional teams to achieve project objectives. While his project evaluation metrics could be more comprehensive and his post-project reviews more detailed, James shows considerable aptitude for managing complex initiatives and delivering measurable outcomes. Overall, James exhibits a methodical approach to project execution, though would benefit from enhancing comprehensive risk management protocols to operate effectively at higher organisational levels.

## Error Handling

The generator includes validation to ensure all required fields are present and correctly formatted. If any required field is missing, it will throw an error with a descriptive message indicating which field is missing.
