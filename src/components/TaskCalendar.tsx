import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Tag, Clock } from 'lucide-react';
import { useState } from 'react';

interface TaskCalendarProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onAddTask: (dueDate?: string) => void;
}

export const TaskCalendar = ({ tasks, onEdit, onAddTask }: TaskCalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Calendar structure calculations
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create an array for calendar days
  const calendarCells: (Date | null)[] = [];
  
  // Padding cells for days of previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(null);
  }

  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(new Date(year, month, d));
  }

  // Helper to format Date to YYYY-MM-DD string locally
  const getLocalDateString = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Tasks due on a specific day
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter((t) => t.dueDate === dateStr);
  };

  const selectedDateTasks = getTasksForDate(selectedDateStr);

  const getPriorityColor = (prio: TaskPriority) => {
    switch (prio) {
      case 'low': return 'bg-blue-500';
      case 'medium': return 'bg-emerald-500';
      case 'high': return 'bg-amber-500';
      case 'critical': return 'bg-rose-500';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'todo': return 'border-blue-400 bg-blue-400/10 text-blue-500';
      case 'in_progress': return 'border-amber-400 bg-amber-400/10 text-amber-500';
      case 'review': return 'border-purple-400 bg-purple-400/10 text-purple-500';
      case 'completed': return 'border-emerald-400 bg-emerald-400/10 text-emerald-500';
    }
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl mx-auto items-start">
      {/* Calendar Grid Section */}
      <div className="flex-1 w-full glass-panel p-5 rounded-3xl flex flex-col gap-4">
        {/* Calendar Header */}
        <div className="flex items-center justify-between pb-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-500" />
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-zinc-100">
              {monthNames[month]} {year}
            </h3>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-semibold text-slate-600 dark:text-zinc-400 cursor-pointer transition-colors"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {daysOfWeek.map((day) => (
            <div key={day} className="text-xs font-bold text-slate-400 dark:text-zinc-500 py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Cells Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="aspect-square bg-slate-50/20 dark:bg-zinc-900/10 rounded-xl" />;
            }

            const dateStr = getLocalDateString(cell);
            const isSelected = dateStr === selectedDateStr;
            const dayTasks = getTasksForDate(dateStr);
            const isToday = getLocalDateString(new Date()) === dateStr;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`aspect-square flex flex-col items-between p-2 rounded-xl border transition-all text-left relative group cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/30'
                    : isToday
                      ? 'border-indigo-400/40 bg-indigo-400/5 hover:border-indigo-400'
                      : 'border-slate-100 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 bg-slate-50/30 dark:bg-zinc-900/20'
                }`}
              >
                {/* Day number */}
                <span className={`text-xs font-bold ${
                  isSelected 
                    ? 'text-indigo-500 dark:text-indigo-400' 
                    : isToday 
                      ? 'text-indigo-500 dark:text-indigo-400 font-extrabold'
                      : 'text-slate-600 dark:text-zinc-400'
                }`}>
                  {cell.getDate()}
                </span>

                {/* Day tasks dot/indicator */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {dayTasks.slice(0, 3).map((task) => (
                    <span
                      key={task.id}
                      className={`w-1.5 h-1.5 rounded-full ${getPriorityColor(task.priority)}`}
                      title={task.title}
                    />
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[8px] leading-none text-slate-400 font-extrabold">
                      +{dayTasks.length - 3}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Task sidebar listing for selected day */}
      <div className="w-full md:w-80 glass-panel p-5 rounded-3xl flex flex-col gap-4 min-h-[350px]">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800/80">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Schedule</span>
            <span className="text-sm font-bold text-slate-700 dark:text-zinc-300">
              {new Date(selectedDateStr).toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric',
                weekday: 'short'
              })}
            </span>
          </div>
          
          <button
            onClick={() => onAddTask(selectedDateStr)}
            className="p-1.5 bg-indigo-500/10 text-indigo-500 rounded-xl hover:bg-indigo-500 hover:text-white transition-all cursor-pointer"
            title="Add task for this day"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Date Tasks List */}
        <div className="flex flex-col gap-3 flex-1 overflow-y-auto max-h-[350px] pr-1">
          {selectedDateTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400 dark:text-zinc-600 gap-2">
              <Clock className="w-8 h-8 opacity-40" />
              <p className="text-xs font-semibold">No tasks scheduled</p>
              <button 
                onClick={() => onAddTask(selectedDateStr)}
                className="text-[10px] text-indigo-500 font-bold hover:underline cursor-pointer"
              >
                Create one now
              </button>
            </div>
          ) : (
            selectedDateTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onEdit(task)}
                className={`p-3 rounded-2xl border flex flex-col gap-1.5 cursor-pointer transition-all hover:translate-x-0.5 ${getStatusColor(task.status)}`}
              >
                <span className={`font-bold text-xs truncate ${task.status === 'completed' ? 'line-through opacity-70' : ''}`}>
                  {task.title}
                </span>
                
                <div className="flex items-center justify-between text-[9px] font-bold opacity-80">
                  <span className="capitalize flex items-center gap-0.5">
                    <Tag className="w-2.5 h-2.5" />
                    {task.category}
                  </span>
                  <span className="uppercase tracking-wider">
                    {task.priority}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
