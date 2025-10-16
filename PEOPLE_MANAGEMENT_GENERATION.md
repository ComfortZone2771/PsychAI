# People Management & Empowerment Paragraph Generation

This document describes the implementation of the People Management & Empowerment paragraph generator for DPSA SMS assessment reports.

## Overview

The People Management & Empowerment generator creates structured evaluation paragraphs based on candidate assessment data. It follows a consistent 8-point structure to ensure comprehensive evaluation coverage.

## Required Data Fields

The generator requires the following fields in the [CandidatePeopleManagementData](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/_utils/types.ts#L114-L127) interface:

1. `fullName` - Candidate's full name
2. `pronouns` - Candidate's preferred pronouns
3. `leadershipApproach` - Description of candidate's leadership style
4. `teamDevelopment` - Evidence of team development efforts
5. `performanceManagement` - Information about performance management practices
6. `delegationSkills` - Details on delegation capabilities
7. `communicationStyle` - Communication approach with team members
8. `conflictResolution` - Conflict resolution strategies
9. `empowermentStrategies` - Empowerment methodologies
10. `organizationalCulture` - Contribution to organizational culture
11. `areasForGrowth` - Areas where candidate could improve
12. `strengthsDemonstrated` - Notable strengths demonstrated

## Usage

### Programmatic Usage

```typescript
import {
  generatePeopleManagementParagraph,
  validatePeopleManagementData,
} from "./supabase/functions/_utils/people_management_generator.ts";

const candidateData = {
  fullName: "Mr. David Chen",
  pronouns: "he/him",
  leadershipApproach:
    "a collaborative leadership approach that values team input and participation",
  teamDevelopment:
    "demonstrated commitment to nurturing team members' professional growth",
  performanceManagement:
    "implemented fair and constructive performance evaluation processes",
  delegationSkills:
    "He effectively delegated responsibilities while maintaining appropriate oversight",
  communicationStyle:
    "maintained open and transparent communication channels with all team members",
  conflictResolution:
    "addressed interpersonal conflicts constructively and promptly",
  empowermentStrategies:
    "employed strategies that encouraged autonomy and decision-making authority",
  organizationalCulture:
    "Successfully fostered a positive and inclusive work environment",
  areasForGrowth:
    "his succession planning approaches could be more systematic and talent retention strategies more innovative",
  strengthsDemonstrated:
    "considerable ability to inspire and motivate teams toward shared objectives",
};

try {
  validatePeopleManagementData(candidateData);
  const paragraph = generatePeopleManagementParagraph(candidateData);
  console.log(paragraph);
} catch (error) {
  console.error("Error:", error.message);
}
```

### API Usage

The generator is exposed as a Supabase Edge Function:

```bash
curl -X POST 'https://your-supabase-project.functions.supabase.co/generate-people-management-paragraph' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "candidateData": {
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
    }
  }'
```

## Generated Paragraph Structure

The generated paragraph follows this 8-point structure:

1. **Leadership Approach** - Opening statement about candidate's leadership style
2. **Team Development** - Evidence of team development efforts
3. **Performance Management** - Information about performance management practices
4. **Delegation Skills** - Details on delegation capabilities
5. **Communication Style** - Communication approach with team members
6. **Conflict Resolution & Empowerment Strategies** - Combined statement about conflict resolution and empowerment
7. **Organizational Culture** - Contribution to organizational culture
8. **Areas for Growth & Strengths** - Concluding statement balancing improvement areas with demonstrated strengths

## Example Output

> Mr. David Chen demonstrates a collaborative leadership approach that values team input and participation. In team development, demonstrated commitment to nurturing team members' professional growth. Regarding performance management, implemented fair and constructive performance evaluation processes. He effectively delegated responsibilities while maintaining appropriate oversight. maintained open and transparent communication channels with all team members. On conflict resolution, addressed interpersonal conflicts constructively and promptly, while employed strategies that encouraged autonomy and decision-making authority. Successfully fostered a positive and inclusive work environment. While his succession planning approaches could be more systematic and talent retention strategies more innovative, David shows considerable ability to inspire and motivate teams toward shared objectives. Overall, David exhibits a collaborative leadership style, though would benefit from developing more advanced coaching and mentoring competencies to operate effectively at higher organisational levels.

## Error Handling

The generator includes validation to ensure all required fields are present and correctly formatted. If any required field is missing, it will throw an error with a descriptive message indicating which field is missing.
