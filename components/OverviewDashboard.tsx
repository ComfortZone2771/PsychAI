
import React from 'react';
import StatCard from './StatCard';
import { ShieldIcon, ClipboardIcon, CalendarIcon, FolderIcon, FilePlusIcon, UserPlusIcon } from './Icons';

interface OverviewDashboardProps {
  userName: string;
  stats: {
    assessmentCount: number;
    activeCasesCount: number;
  };
}

const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ userName, stats }) => {
  const statCards = [
    { title: 'Psychometric Assessments', value: String(stats.assessmentCount), period: 'Total Cases', icon: <ClipboardIcon className="h-6 w-6 text-amber-700" />, iconBg: 'bg-amber-100 dark:bg-amber-900/50', periodText: 'text-amber-600' },
    { title: 'Active Cases', value: String(stats.activeCasesCount), period: 'Ongoing', icon: <FolderIcon className="h-6 w-6 text-gray-700 dark:text-gray-300" />, iconBg: 'bg-gray-200 dark:bg-gray-700', periodText: 'text-gray-600' },
  ];

  return (
    <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
        {statCards.map(stat => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            period={stat.period}
            icon={stat.icon}
            iconBgColor={stat.iconBg}
            periodTextColor={stat.periodText}
          />
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-theme-surface p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-theme-main">Welcome back, {userName}!</h2>
          <p className="text-sm text-theme-secondary mt-1">Here's a quick overview of your key activities.</p>
          <div className="mt-6 flex items-center gap-4 flex-wrap">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-primary-hover transition-colors">
              <FilePlusIcon className="h-5 w-5" />
              New Quote
            </button>
            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-theme-main hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-colors">
              <CalendarIcon className="h-5 w-5 text-theme-secondary" />
              Schedule
            </button>
            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-theme-main hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-colors">
              <UserPlusIcon className="h-5 w-5 text-theme-secondary" />
              Add Contact
            </button>
          </div>
        </div>

        <div className="bg-theme-surface p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-theme-main">Recent Activity Overview</h2>
          <div className="mt-4 h-48 flex items-center justify-center border-2 border-dashed border-theme-border rounded-lg">
            <p className="text-sm text-theme-secondary text-center px-4">(Chart placeholder - e.g., Reports Created vs Assessments Conducted)</p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default OverviewDashboard;
