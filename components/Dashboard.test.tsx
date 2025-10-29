import { vi, describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from './Dashboard';
import { CaseStatus } from '../types';

// Mock the Icons components
vi.mock('./Icons', () => ({
  SearchIcon: () => <div />,
  FilePlusIcon: () => <div />,
  BriefcaseIcon: () => <div />,
  CheckSquareIcon: () => <div />,
  EditIcon: () => <div />,
  ChevronsLeftIcon: () => <div />,
  ChevronsRightIcon: () => <div />,
  LoaderIcon: () => <div />,
  PlayIcon: () => <div />,
  VideoIcon: () => <div />,
  FileTextIcon: () => <div />,
  ClockIcon: () => <div />,
  XIcon: () => <div />,
  BarChartIcon: () => <div />,
  CheckCircleIcon: () => <div />,
  XCircleIcon: () => <div />,
  MessageSquareIcon: () => <div />,
  SendIcon: () => <div />,
}));

const mockCases = [
  {
    id: '1',
    created_at: new Date().toISOString(),
    last_updated_at: new Date().toISOString(),
    user_id: 'user-1',
    organization_id: 'org-1',
    status: CaseStatus.Completed,
    candidate_name: 'John Doe',
    title: 'Software Engineer',
    media: [],
    dpsa_scoring_results: [
      { id: 'res-1', task_id: 2, competency_name: 'Task 2 Competency', raw_score: 3.5, dpsa_score: 4, scoring_details_json: [{ indicator: 'Indicator A', rawScore: 3.5, weight: 1, weightedScore: 3.5 }] },
      { id: 'res-2', task_id: 3, competency_name: 'Task 3 Competency', raw_score: 2.5, dpsa_score: 3, scoring_details_json: [{ indicator: 'Indicator B', rawScore: 2.5, weight: 1, weightedScore: 2.5 }] },
    ],
  },
];

describe('Dashboard', () => {
  it('renders TaskScoringView for Task 2 and Task 3 tabs', () => {
    render(
      <Dashboard
        cases={mockCases}
        selectedCase={mockCases[0]}
        onSelectCase={() => {}}
        onNewCase={() => {}}
        isCasesLoading={false}
        onStartAnalysis={() => {}}
        onUpdateReport={() => {}}
      />
    );

    // Click on Task 2 tab
    fireEvent.click(screen.getByText('Task 2 - Document Review'));
    expect(screen.getByText('Task 2 Scoring Details')).toBeInTheDocument();
    expect(screen.getByText('Task 2 Competency')).toBeInTheDocument();

    // Click on Task 3 tab
    fireEvent.click(screen.getByText('Task 3 - Document Review'));
    expect(screen.getByText('Task 3 Scoring Details')).toBeInTheDocument();
    expect(screen.getByText('Task 3 Competency')).toBeInTheDocument();
  });
});
