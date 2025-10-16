# Change Management Paragraph Generation

This document describes the implementation of the Change Management paragraph generator for DPSA SMS assessment reports.

## Overview

The Change Management generator creates structured evaluation paragraphs based on candidate assessment data. It follows a consistent 8-point structure to ensure comprehensive evaluation coverage.

## Required Data Fields

The generator requires the following fields in the [CandidateChangeManagementData](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/_utils/types.ts#L84-L97) interface:

1. `fullName` - Candidate's full name
2. `pronouns` - Candidate's preferred pronouns
3. `changeInitiation` - Description of candidate's approach to initiating change
4. `resistanceHandling` - Evidence of managing resistance to change
5. `communicationStrategy` - Information about change communication approaches
6. `stakeholderEngagement` - Details on stakeholder involvement
7. `implementationApproach` - Implementation methodology
8. `monitoringEvaluation` - Monitoring and evaluation strategies
9. `sustainabilityMeasures` - Measures to ensure change sustainability
10. `organizationalImpact` - Impact of change on the organisation
11. `areasForGrowth` - Areas where candidate could improve
12. `strengthsDemonstrated` - Notable strengths demonstrated

## Usage

### Programmatic Usage

```typescript
import {
  generateChangeManagementParagraph,
  validateChangeManagementData,
} from "./supabase/functions/_utils/change_management_generator.ts";

const candidateData = {
  fullName: "Dr. Maria Garcia",
  pronouns: "she/her",
  changeInitiation:
    "a proactive approach to identifying the need for organisational change",
  resistanceHandling:
    "demonstrated skill in addressing stakeholder concerns and building consensus",
  communicationStrategy:
    "employed a multi-channel communication approach to ensure message clarity",
  stakeholderEngagement:
    "She actively engaged with all levels of the organisation to secure buy-in",
  implementationApproach:
    "Her implementation approach involved phased rollouts with pilot testing",
  monitoringEvaluation:
    "established clear metrics to track progress and measure success",
  sustainabilityMeasures:
    "implemented reinforcement mechanisms to embed changes in organisational culture",
  organizationalImpact:
    "Successfully achieved the desired outcomes with minimal disruption to operations",
  areasForGrowth:
    "her long-term impact assessment could be more comprehensive and follow-up evaluations more systematic",
  strengthsDemonstrated:
    "considerable ability to navigate complex organisational dynamics and deliver sustainable change",
};

try {
  validateChangeManagementData(candidateData);
  const paragraph = generateChangeManagementParagraph(candidateData);
  console.log(paragraph);
} catch (error) {
  console.error("Error:", error.message);
}
```

### API Usage

The generator is exposed as a Supabase Edge Function:

```bash
curl -X POST 'https://your-supabase-project.functions.supabase.co/generate-change-management-paragraph' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "candidateData": {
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
    }
  }'
```

## Generated Paragraph Structure

The generated paragraph follows this 8-point structure:

1. **Change Initiation** - Opening statement about candidate's approach to initiating change
2. **Resistance Handling** - Evidence of managing resistance to change
3. **Communication Strategy** - Information about change communication approaches
4. **Stakeholder Engagement** - Details on stakeholder involvement
5. **Implementation Approach** - Implementation methodology
6. **Monitoring & Evaluation & Sustainability** - Combined statement about monitoring, evaluation, and sustainability measures
7. **Organizational Impact** - Impact of change on the organisation
8. **Areas for Growth & Strengths** - Concluding statement balancing improvement areas with demonstrated strengths

## Example Output

> Dr. Maria Garcia demonstrates a proactive approach to identifying the need for organisational change. In handling resistance to change, demonstrated skill in addressing stakeholder concerns and building consensus. Regarding communication strategy, employed a multi-channel communication approach to ensure message clarity. She actively engaged with all levels of the organisation to secure buy-in. Her implementation approach involved phased rollouts with pilot testing. On monitoring and evaluation, established clear metrics to track progress and measure success, while implemented reinforcement mechanisms to embed changes in organisational culture. Successfully achieved the desired outcomes with minimal disruption to operations. While her long-term impact assessment could be more comprehensive and follow-up evaluations more systematic, Maria shows considerable ability to navigate complex organisational dynamics and deliver sustainable change. Overall, Maria exhibits a proactive approach to organisational transformation, though would benefit from developing more sophisticated resistance management techniques to operate effectively at higher organisational levels.

## Error Handling

The generator includes validation to ensure all required fields are present and correctly formatted. If any required field is missing, it will throw an error with a descriptive message indicating which field is missing.
