import React from 'react';
import { Target } from 'lucide-react';
import { TaskStats as ITaskStats } from '../types';

interface TaskStatsProps {
  stats: ITaskStats;
  compact?: boolean;
}

export const TaskStats: React.FC<TaskStatsProps> = ({ stats, compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs font-mono">
        <div className="flex-1 bg-zinc-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-full transition-all duration-300"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
        <span className="text-zinc-400 text-[10px] shrink-0">
          {stats.completed}/{stats.total} ({stats.percent}%)
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#18181b] border border-zinc-800 rounded-lg p-3 space-y-2 font-mono text-zinc-300">
      {/* Progress Bar & Header */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5 text-blue-400" />
          <span>completion_rate</span>
        </div>
        <span className="text-emerald-400 font-bold">
          {stats.percent}%
        </span>
      </div>

      <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: `${stats.percent}%` }}
        />
      </div>

      {/* Stats Chips */}
      <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
        <div className="bg-[#121215] p-2 rounded border border-zinc-800">
          <div className="text-zinc-500 text-[10px]">active</div>
          <div className="font-bold text-zinc-200">{stats.active}</div>
        </div>

        <div className="bg-[#121215] p-2 rounded border border-zinc-800">
          <div className="text-zinc-500 text-[10px]">today</div>
          <div className="font-bold text-amber-400">{stats.todayCount}</div>
        </div>

        <div className="bg-[#121215] p-2 rounded border border-zinc-800">
          <div className="text-zinc-500 text-[10px]">urgent</div>
          <div className="font-bold text-red-400">{stats.urgent}</div>
        </div>
      </div>
    </div>
  );
};
