import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  period: string;
  icon: React.ReactNode;
  iconBgColor: string;
  periodTextColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, period, icon, iconBgColor, periodTextColor }) => {
  return (
    <div className="bg-theme-surface p-5 rounded-lg shadow-sm flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-theme-secondary">{title}</p>
        <p className="text-3xl font-bold text-theme-main mt-1">{value}</p>
        <p className={`text-sm font-medium mt-2 ${periodTextColor}`}>{period}</p>
      </div>
      <div className={`p-3 rounded-lg ${iconBgColor}`}>
        {icon}
      </div>
    </div>
  );
};

export default StatCard;