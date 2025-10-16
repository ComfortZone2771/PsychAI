import React, { useEffect, useRef } from 'react';

// Define types for our Gantt component
interface GanttTask {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string[];
  custom_class?: string;
}

interface HkGanttProps {
  tasks: GanttTask[];
  onClick?: (task: GanttTask) => void;
  onViewChange?: (mode: string) => void;
  onDateChange?: (task: GanttTask, start: Date, end: Date) => void;
  onProgressChange?: (task: GanttTask, progress: number) => void;
  viewMode?: string;
  customPopupHtml?: (task: GanttTask) => string;
}

const HkGantt: React.FC<HkGanttProps> = ({ 
  tasks, 
  onClick, 
  onViewChange, 
  onDateChange, 
  onProgressChange, 
  viewMode = 'Day', 
  customPopupHtml 
}) => {
  const chartRef = useRef<HTMLDivElement>(null);

  // Default popup HTML function
  const popupHtml = (task: GanttTask) => {
    return `
      <div class="popover fade show bs-popover-right gantt-task-details" role="tooltip">
        <div class="arrow"></div>
        <div class="popover-body">
          <h5>${task.name}</h5>
          <p class="mb-2">Expected to finish by ${task.end}</p>
          <div class="progress mb-2" style="height: 10px;">
            <div class="progress-bar" role="progressbar" style="width: ${task.progress}%;" aria-valuenow="${task.progress}" aria-valuemin="0" aria-valuemax="100">
              ${task.progress}%
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Render a simple Gantt chart using CSS and HTML
  const renderGanttChart = () => {
    if (!chartRef.current || tasks.length === 0) return;

    // Find min and max dates
    const dates = tasks.flatMap(task => [new Date(task.start), new Date(task.end)]);
    const minDate = new Date(Math.min(...dates.map(date => date.getTime())));
    const maxDate = new Date(Math.max(...dates.map(date => date.getTime())));
    
    // Calculate total duration in days
    const totalDuration = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Create time scale
    const timeScale = [];
    const currentDate = new Date(minDate);
    while (currentDate <= maxDate) {
      timeScale.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Clear previous content
    chartRef.current.innerHTML = '';

    // Create container
    const container = document.createElement('div');
    container.className = 'gantt-container';
    container.style.cssText = `
      font-family: Arial, sans-serif;
      overflow-x: auto;
      border: 1px solid #ddd;
      border-radius: 4px;
    `;

    // Create header
    const header = document.createElement('div');
    header.className = 'gantt-header';
    header.style.cssText = `
      display: flex;
      background-color: #f8f9fa;
      border-bottom: 1px solid #ddd;
    `;

    // Empty cell for task names column
    const nameLabel = document.createElement('div');
    nameLabel.className = 'gantt-name-label';
    nameLabel.style.cssText = `
      width: 200px;
      padding: 10px;
      font-weight: bold;
      border-right: 1px solid #ddd;
    `;
    nameLabel.textContent = 'Task';
    header.appendChild(nameLabel);

    // Date headers
    timeScale.forEach(date => {
      const dateCell = document.createElement('div');
      dateCell.className = 'gantt-date';
      dateCell.style.cssText = `
        flex: 1;
        min-width: 40px;
        padding: 10px 5px;
        text-align: center;
        border-right: 1px solid #eee;
        font-size: 12px;
      `;
      dateCell.textContent = formatDate(date.toISOString());
      header.appendChild(dateCell);
    });

    container.appendChild(header);

    // Create task rows
    tasks.forEach(task => {
      const taskRow = document.createElement('div');
      taskRow.className = 'gantt-row';
      taskRow.style.cssText = `
        display: flex;
        border-bottom: 1px solid #eee;
        min-height: 50px;
      `;

      // Task name
      const taskName = document.createElement('div');
      taskName.className = 'gantt-task-name';
      taskName.style.cssText = `
        width: 200px;
        padding: 10px;
        border-right: 1px solid #ddd;
        font-weight: 500;
        display: flex;
        align-items: center;
      `;
      taskName.textContent = task.name;
      taskRow.appendChild(taskName);

      // Task bar container
      const barContainer = document.createElement('div');
      barContainer.className = 'gantt-bar-container';
      barContainer.style.cssText = `
        flex: 1;
        display: flex;
        position: relative;
        padding: 5px 0;
      `;

      // Calculate task position
      const taskStart = new Date(task.start);
      const taskEnd = new Date(task.end);
      const startOffset = Math.ceil((taskStart.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
      const taskDuration = Math.ceil((taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24));

      // Task bar
      const taskBar = document.createElement('div');
      taskBar.className = 'gantt-task-bar';
      taskBar.style.cssText = `
        position: absolute;
        height: 30px;
        background-color: #007bff;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
        cursor: pointer;
        left: ${(startOffset / totalDuration) * 100}%;
        width: ${(taskDuration / totalDuration) * 100}%;
      `;
      
      // Add progress indicator
      const progressIndicator = document.createElement('div');
      progressIndicator.className = 'gantt-progress';
      progressIndicator.style.cssText = `
        position: absolute;
        height: 100%;
        background-color: #28a745;
        border-radius: 4px;
        width: ${task.progress}%;
      `;
      taskBar.appendChild(progressIndicator);

      // Add progress text
      const progressText = document.createElement('span');
      progressText.style.cssText = `
        position: relative;
        z-index: 1;
        padding: 0 5px;
      `;
      progressText.textContent = `${task.progress}%`;
      taskBar.appendChild(progressText);

      // Add click handler
      taskBar.addEventListener('click', () => {
        if (onClick) onClick(task);
      });

      // Add hover popup
      taskBar.addEventListener('mouseenter', (e) => {
        const popup = document.createElement('div');
        popup.className = 'gantt-popup';
        popup.innerHTML = customPopupHtml ? customPopupHtml(task) : popupHtml(task);
        popup.style.cssText = `
          position: absolute;
          top: -100px;
          left: 0;
          background: white;
          border: 1px solid #ddd;
          border-radius: 4px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          padding: 10px;
          z-index: 1000;
          min-width: 200px;
        `;
        taskBar.appendChild(popup);
      });

      taskBar.addEventListener('mouseleave', () => {
        const popup = taskBar.querySelector('.gantt-popup');
        if (popup) popup.remove();
      });

      barContainer.appendChild(taskBar);
      taskRow.appendChild(barContainer);
      container.appendChild(taskRow);
    });

    chartRef.current.appendChild(container);
  };

  useEffect(() => {
    renderGanttChart();
  }, [tasks, viewMode]);

  return (
    <div
      ref={chartRef}
      className="hk-gantt-container"
    />
  );
};

export default HkGantt;