
import React from 'react';
import { Task, Quadrant } from '../types';
import { CheckCircleIcon } from './icons';

interface TaskBoardProps {
  tasks: Task[];
  onTaskUpdate: (task: Task) => void;
}

interface QuadrantConfig {
  title: Quadrant;
  description: string;
  bgColor: string;
  borderColor: string;
}

const quadrantConfigs: Record<Exclude<Quadrant, null>, QuadrantConfig> = {
  'Quick Win': { title: 'Quick Win', description: 'High Impact, Low Effort', bgColor: 'bg-green-900/50', borderColor: 'border-green-500' },
  'Deep Work': { title: 'Deep Work', description: 'High Impact, High Effort', bgColor: 'bg-blue-900/50', borderColor: 'border-blue-500' },
  'Busywork': { title: 'Busywork', description: 'Low Impact, Low Effort', bgColor: 'bg-yellow-900/50', borderColor: 'border-yellow-500' },
  'Low Priority': { title: 'Low Priority', description: 'Low Impact, High Effort', bgColor: 'bg-red-900/50', borderColor: 'border-red-500' },
};

const TaskCard: React.FC<{ task: Task; onTaskUpdate: (task: Task) => void }> = ({ task, onTaskUpdate }) => {
  const handleToggleDone = () => {
    onTaskUpdate({ ...task, status: task.status === 'done' ? 'todo' : 'done' });
  };

  return (
    <div className={`p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-all duration-200 group ${task.status === 'done' ? 'opacity-50' : ''}`}>
      <div className="flex items-start justify-between">
        <p className={`text-sm text-gray-200 ${task.status === 'done' ? 'line-through' : ''}`}>
          {task.title}
        </p>
        <button onClick={handleToggleDone} className="flex-shrink-0 ml-2 p-1 rounded-full hover:bg-gray-500">
          <CheckCircleIcon className={`h-5 w-5 ${task.status === 'done' ? 'text-green-400' : 'text-gray-400 group-hover:text-green-400'}`} />
        </button>
      </div>
    </div>
  );
};


const TaskQuadrant: React.FC<{ config: QuadrantConfig; tasks: Task[]; onTaskUpdate: (task: Task) => void }> = ({ config, tasks, onTaskUpdate }) => {
  return (
    <div className={`rounded-xl border ${config.borderColor} ${config.bgColor} p-4 flex flex-col`}>
      <div className="mb-3">
        <h3 className="font-bold text-lg text-gray-100">{config.title}</h3>
        <p className="text-xs text-gray-400">{config.description}</p>
      </div>
      <div className="space-y-2 flex-1">
        {tasks.length > 0 ? (
          tasks.map(task => <TaskCard key={task.id} task={task} onTaskUpdate={onTaskUpdate} />)
        ) : (
          <div className="flex items-center justify-center h-full text-sm text-gray-500">No tasks here.</div>
        )}
      </div>
    </div>
  );
};

const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, onTaskUpdate }) => {
  const unprioritizedTasks = tasks.filter(t => t.status === 'pending_priority');
  const getTasksForQuadrant = (quadrant: Quadrant) => tasks.filter(t => t.quadrant === quadrant && t.status !== 'done');
  const doneTasks = tasks.filter(t => t.status === 'done');

  return (
    <div className="flex flex-col h-full p-4 md:p-6 bg-gray-900">
      <h2 className="text-2xl font-bold mb-4 text-gray-100">Task Dashboard</h2>
      
      {unprioritizedTasks.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-cyan-400 mb-2">Pending Prioritization</h3>
          <div className="bg-gray-800 p-3 rounded-lg space-y-2">
            {unprioritizedTasks.map(task => (
              <div key={task.id} className="text-sm text-gray-300 p-2 bg-gray-700/50 rounded animate-pulse">
                {task.title}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        {Object.values(quadrantConfigs).map(config => (
          <TaskQuadrant
            key={config.title}
            config={config}
            tasks={getTasksForQuadrant(config.title)}
            onTaskUpdate={onTaskUpdate}
          />
        ))}
      </div>
      
       {doneTasks.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-green-400 mb-2">Completed Tasks</h3>
          <div className="bg-gray-800 p-3 rounded-lg space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
            {doneTasks.map(task => (
              <div key={task.id} className="text-sm text-gray-400 p-2 bg-gray-700/50 rounded line-through">
                {task.title}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
