import type { Task, TaskPriority, TaskCategory } from '../types/task';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp, BarChart3, Tag } from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
  onQuickComplete: (id: string) => void;
  onNavigateToView: (view: 'board' | 'list' | 'calendar') => void;
}

export const Dashboard = ({ tasks, onQuickComplete, onNavigateToView }: DashboardProps) => {
  // Calculations
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const review = tasks.filter((t) => t.status === 'review').length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === 'completed') return false;
    const d = new Date(t.dueDate);
    d.setHours(0, 0, 0, 0);
    return d.getTime() < today.getTime();
  });

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Breakdown by priority
  const priorityCounts: Record<TaskPriority, number> = {
    low: tasks.filter((t) => t.priority === 'low').length,
    medium: tasks.filter((t) => t.priority === 'medium').length,
    high: tasks.filter((t) => t.priority === 'high').length,
    critical: tasks.filter((t) => t.priority === 'critical').length,
  };

  // Breakdown by category
  const categories: TaskCategory[] = ['work', 'personal', 'health', 'finance', 'urgent', 'shopping', 'other'];
  const categoryCounts = categories.reduce((acc, cat) => {
    acc[cat] = tasks.filter((t) => t.category === cat).length;
    return acc;
  }, {} as Record<TaskCategory, number>);

  // Dynamic feedback messages based on completion rates
  const getInsights = () => {
    if (total === 0) return "Add some tasks to get started with your productivity dashboard!";
    if (completionRate === 100) return "Outstanding! You've checked off every single task on your radar. Take a deep breath!";
    if (completionRate >= 75) return "Excellent progress! You're crushing your objectives today. Keep the momentum going!";
    if (completionRate >= 40) return "You're mid-way through! Focus on high-priority items to finish strong.";
    return "Let's kick things off! Start by tackling your most critical tasks.";
  };

  // Circular progress stroke logic
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      {/* Welcome header widget */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
        {/* Background glow blobs */}
        <div
          className="rounded-full blur-3xl opacity-50"
          style={{
            position: 'absolute',
            top: '-60px',
            right: '-60px',
            width: '18rem',
            height: '18rem',
            background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
          }}
        />
        <div
          className="rounded-full blur-3xl opacity-30"
          style={{
            position: 'absolute',
            bottom: '-40px',
            left: '-40px',
            width: '12rem',
            height: '12rem',
            background: 'radial-gradient(circle, var(--accent-cyan), transparent 70%)',
          }}
        />

        <div className="flex flex-col gap-1.5 z-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight" style={{color: 'var(--text-main)'}}>
            Welcome to <span className="text-gradient">ZenFlow</span>
          </h2>
          <p className="text-sm max-w-lg" style={{color: 'var(--text-muted)'}}>
            {getInsights()}
          </p>
        </div>

        {/* Completion Ring Widget */}
        <div
          className="flex items-center gap-4 p-4 rounded-2xl z-10"
          style={{background: 'var(--bg-surface)', border: '1px solid var(--card-border)'}}
        >
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32" cy="32" r={radius / 2}
                fill="none"
                stroke="var(--bg-subtle)"
                strokeWidth="5"
              />
              <circle
                cx="32" cy="32" r={radius / 2}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="5"
                strokeDasharray={circumference / 2}
                strokeDashoffset={(circumference / 2) - (completionRate / 100) * (circumference / 2)}
                strokeLinecap="round"
                style={{transition: 'stroke-dashoffset 1s ease-out', filter: 'drop-shadow(0 0 6px var(--primary-glow))'}}
              />
            </svg>
            <span className="absolute text-sm font-extrabold" style={{color: 'var(--text-main)'}}>{completionRate}%</span>
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-widest" style={{color: 'var(--text-muted)'}}>Overall Progress</div>
            <div className="text-sm font-bold mt-0.5" style={{color: 'var(--text-main)'}}>
              {completed}/{total} Tasks Done
            </div>
          </div>
        </div>
      </div>

      {/* Grid statistics rows */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks',  value: total,                    sub: `${tasks.length} tracked`,          icon: <BarChart3 className="w-4 h-4" />,    iconBg: 'var(--bg-subtle)',           iconColor: 'var(--primary)',    view: 'list' as const },
          { label: 'Active',       value: inProgress + todo + review, sub: `${todo} · ${inProgress} · ${review}`, icon: <TrendingUp className="w-4 h-4" />,  iconBg: 'rgba(245,158,11,0.12)',     iconColor: '#f59e0b',           view: 'board' as const },
          { label: 'Completed',    value: completed,                sub: 'tasks crossed off',                 icon: <CheckCircle2 className="w-4 h-4" />, iconBg: 'rgba(16,185,129,0.12)',     iconColor: '#10b981',           view: 'list' as const },
          { label: 'Overdue',      value: overdueTasks.length,      sub: 'passed deadline',                  icon: <Clock className="w-4 h-4" />,        iconBg: overdueTasks.length > 0 ? 'rgba(239,68,68,0.12)' : 'var(--bg-subtle)', iconColor: overdueTasks.length > 0 ? '#ef4444' : 'var(--text-muted)', view: 'calendar' as const },
        ].map(({ label, value, sub, icon, iconBg, iconColor, view }) => (
          <div
            key={label}
            onClick={() => onNavigateToView(view)}
            className="glass-panel stat-card-clickable p-5 rounded-2xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{color: 'var(--text-muted)'}}>{label}</span>
              <div className="p-2 rounded-xl" style={{background: iconBg, color: iconColor}}>
                {icon}
              </div>
            </div>
            <span className="text-3xl font-extrabold" style={{color: label === 'Overdue' && overdueTasks.length > 0 ? '#ef4444' : 'var(--text-main)'}}>
              {value}
            </span>
            <span className="text-xs font-medium" style={{color: 'var(--text-muted)'}}>{sub}</span>
          </div>
        ))}
      </div>

      {/* Analytics Breakdown Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Priorities distribution */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4">
          <h3 className="font-bold text-lg" style={{color: 'var(--text-main)'}}>Priority Breakdown</h3>
          <div className="flex flex-col gap-4 mt-1">
            {(['critical', 'high', 'medium', 'low'] as TaskPriority[]).map((prio) => {
              const count = priorityCounts[prio];
              const percent = total > 0 ? Math.round((count / total) * 100) : 0;
              const barColor =
                prio === 'critical' ? '#ef4444' :
                prio === 'high' ? '#f59e0b' :
                prio === 'medium' ? '#10b981' : '#3b82f6';

              return (
                <div key={prio} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="capitalize font-semibold" style={{color: 'var(--text-main)'}}>{prio}</span>
                    <span className="font-bold" style={{color: 'var(--text-muted)'}}>{count} ({percent}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{background: 'var(--bg-subtle)'}}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${percent}%`, background: barColor, boxShadow: `0 0 8px ${barColor}66` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Categories panel */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4">
          <h3 className="font-bold text-lg" style={{color: 'var(--text-main)'}}>Categories</h3>
          <div className="flex flex-col gap-2.5 mt-1 overflow-y-auto max-h-[260px] pr-1">
            {categories.map((cat) => {
              const count = categoryCounts[cat];
              const percent = total > 0 ? Math.round((count / total) * 100) : 0;

              return (
                <div key={cat}
                  className="flex items-center justify-between gap-3 text-xs p-2.5 rounded-xl"
                  style={{background: 'var(--bg-surface)', border: '1px solid var(--card-border)'}}
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg" style={{background: 'var(--primary-glow)', color: 'var(--primary)'}}>
                      <Tag className="w-3.5 h-3.5" />
                    </div>
                    <span className="capitalize font-semibold" style={{color: 'var(--text-main)'}}>{cat}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold" style={{color: 'var(--text-main)'}}>{count}</span>
                    <span style={{color: 'var(--card-border)'}}>|</span>
                    <span className="font-semibold" style={{color: 'var(--text-muted)'}}>{percent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Overdue checklist */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4">
          <h3 className="font-bold text-lg" style={{color: 'var(--text-main)'}}>Urgent Checklist</h3>
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[260px] pr-1">
            {overdueTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                <CheckCircle2 className="w-10 h-10" style={{color: '#10b981', opacity: 0.6}} />
                <p className="text-sm font-semibold" style={{color: 'var(--text-muted)'}}>No overdue tasks</p>
                <p className="text-xs" style={{color: 'var(--text-placeholder)'}}>You're completely on schedule!</p>
              </div>
            ) : (
              overdueTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3 rounded-2xl gap-3 group transition-all duration-200"
                  style={{background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)'}}
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-semibold text-sm truncate" style={{color: 'var(--text-main)'}}>{t.title}</span>
                    <span className="text-rose-500 text-xs font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Overdue ({t.dueDate})
                    </span>
                  </div>

                  <button
                    onClick={() => onQuickComplete(t.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all cursor-pointer flex-shrink-0"
                    style={{background: 'rgba(239,68,68,0.10)'}}
                    title="Mark Completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
