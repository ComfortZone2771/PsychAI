import React from 'react';
import { DpsaScoringResult } from '../types';
import { BarChartIcon, CheckCircleIcon, XCircleIcon } from './Icons';

interface TaskScoringViewProps {
  results: DpsaScoringResult[];
  taskId: number;
}

const TaskScoringView: React.FC<TaskScoringViewProps> = ({ results, taskId }) => {
  const taskResults = results.filter(r => r.task_id === taskId);

  if (taskResults.length === 0) {
    return (
      <div className="bg-theme-surface rounded-lg shadow-sm border border-theme-border p-6 min-h-[400px] flex items-center justify-center">
        <div className="text-center text-theme-secondary">
          <BarChartIcon className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h4 className="font-semibold text-lg">No Scoring Results</h4>
          <p>Scoring results for Task {taskId} are not yet available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-theme-surface rounded-lg shadow-sm border border-theme-border p-6">
      <h3 className="text-xl font-bold text-theme-main mb-4">Task {taskId} Scoring Details</h3>
      <div className="space-y-6">
        {taskResults.map(result => (
          <div key={result.id} className="border-b border-theme-border pb-4">
            <h4 className="text-lg font-semibold text-theme-main mb-2">{result.competency_name}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-theme-secondary">Raw Score</p>
                <p className="text-2xl font-bold text-theme-main">{result.raw_score.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-theme-secondary">DPSA Score</p>
                <p className="text-2xl font-bold text-brand-primary">{result.dpsa_score}</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-theme-secondary mb-2">Indicator Details</p>
              <ul className="space-y-2">
                {result.scoring_details_json.map(detail => (
                  <li key={detail.indicator} className="flex items-center justify-between p-2 bg-theme-subtle rounded-md">
                    <span className="text-theme-main">{detail.indicator}</span>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-theme-secondary">Raw: {detail.rawScore}</span>
                      <span className="text-sm text-theme-secondary">Weight: {detail.weight}</span>
                      <span className="font-semibold text-theme-main">Weighted: {detail.weightedScore.toFixed(2)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskScoringView;
