# DPSA SMS Strategic Capability & Leadership Paragraph Generation

## Overview

This document explains how to generate DPSA SMS Strategic Capability & Leadership paragraphs using the provided tools and templates.

## Components

### 1. Template Files

- `dpsa_sms_strategic_capability_template.md` - Template for manual paragraph creation
- `dpsa_sms_strategic_capability_example.md` - Example with sample data

### 2. Automated Generation Tools

- `supabase/functions/_utils/strategic_capability_generator.ts` - TypeScript function for programmatic generation
- `supabase/functions/generate-strategic-paragraph.ts` - Supabase Edge Function for on-demand generation

## Usage Instructions

### Manual Generation

1. Use the template in `dpsa_sms_strategic_capability_template.md`
2. Replace all bracketed placeholders with actual candidate information
3. Follow the 8-point structure strictly

### Programmatic Generation

1. Import the `generateStrategicCapabilityParagraph` function
2. Provide a `CandidateStrategicData` object with all required fields
3. The function returns a formatted paragraph

### Edge Function Generation

1. Deploy the `generate-strategic-paragraph.ts` Edge Function to Supabase
2. Call the function with a JSON payload containing `candidateData`
3. Receive the generated paragraph in the response

## Required Data Structure

The `CandidateStrategicData` interface requires the following information:

```typescript
interface CandidateStrategicData {
  // Candidate Details
  fullName: string;
  pronouns: string;

  // OPP Leadership Styles
  primaryStyle: {
    name: string;
    definition: string;
  };
  secondaryStyle?: {
    name: string;
    definition: string;
  };

  // Behavioural Assessment Evidence
  initialAnalysis: string;
  rolePlayPerformance: string;
  strategicThinking: string;
  stakeholderEngagement: string;
  areasForImprovement: string;
  positiveAspects: string;
  innovationAndPracticality: string;

  // CPP Results
  currentCognitiveLevel: {
    name: string;
    definition: string;
  };
  potentialCognitiveLevel: {
    name: string;
    definition: string;
  };
}
```

## 8-Point Structure Requirements

The generated paragraph must follow this strict structure:

1. **OPP Leadership Style Introduction** - Define primary (and secondary) leadership styles
2. **Initial Analysis/SWOT** - Comment on competency exercise understanding
3. **Role-play Performance** - Describe behavior during role-play task
4. **Strategic Thinking** - Discuss opportunity identification and capitalization
5. **Stakeholder Engagement** - Detail approach to internal/external stakeholders
6. **Areas for Improvement** - Identify gaps or weaker areas
7. **Positive Aspects** - Highlight strengths despite limitations
8. **Overall Assessment** - Integrate CPP results and provide concluding evaluation

## Example Payload for Edge Function

```json
{
  "candidateData": {
    "fullName": "Ms. Sarah Johnson",
    "pronouns": "she/her",
    "primaryStyle": {
      "name": "Negotiative Leadership",
      "definition": "Motivates using incentives and persuasion, negotiates arrangements, skilled in image management, may adjust approach or use unconventional methods"
    },
    "secondaryStyle": {
      "name": "Consultative Leadership",
      "definition": "Seeks input from others, builds consensus, values collaboration in decision-making"
    },
    "initialAnalysis": "identified key issues such as budget constraints, staff retention, and service delivery challenges with a comprehensive understanding, though her analysis could have been more thorough in addressing potential risks",
    "rolePlayPerformance": "her performance was adaptive and clear as she effectively communicated strategic initiatives and demonstrated flexibility when faced with unexpected challenges",
    "strategicThinking": "She successfully capitalized on technology modernization and partnership opportunities, developing coherent strategic goals aligned with departmental objectives",
    "stakeholderEngagement": "Her approach to stakeholder engagement emphasized community consultation through public forums, with structured proposals for labor union involvement and mentioned collaboration with provincial departments",
    "areasForImprovement": "she could have provided more specific metrics for success and lacked detail on risk mitigation strategies, with her analysis not fully addressing intergovernmental coordination challenges",
    "positiveAspects": "despite these limitations, a systematic planning approach was evident, and she clearly communicated complex initiatives during the role-play",
    "innovationAndPracticality": "Although her plans showed moderate rather than breakthrough innovation, they featured practical implementation strategies likely to yield measurable improvements",
    "currentCognitiveLevel": {
      "name": "Tactical Strategy",
      "definition": "comfortable with planning, budgeting, improving functional systems over 1-3 years in management or professional roles"
    },
    "potentialCognitiveLevel": {
      "name": "Parallel Processing",
      "definition": "capacity for handling complex, vague, interactive, and dynamic systems over 5 years, including formulating broad strategy and integrating systems"
    }
  }
}
```
