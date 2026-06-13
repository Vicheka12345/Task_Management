import { useState, useEffect } from 'react';
import type { Task, TaskStatus, TaskPriority, TaskCategory } from './types/task';
import { Dashboard } from './components/Dashboard';
import { TaskBoard } from './components/TaskBoard';
import { TaskList } from './components/TaskList';
import { TaskCalendar } from './components/TaskCalendar';
import { TaskModal } from './components/TaskModal';
import { Confetti } from './components/Confetti';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  ListTodo, 
  CalendarDays, 
  Plus, 
  Search, 
  Sun, 
  Moon, 
  Sparkles,
  SlidersHorizontal,
  X
} from 'lucide-react';

// Elegant pre-populated tasks to make the app look alive and professional at first launch
const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Design ZenFlow Dashboard Interface',
    description: 'Create high-fidelity mockups and implement the layout using custom glassmorphic CSS layers and vibrant CSS HSL tokens.',
    status: 'in_progress',
    priority: 'high',
    category: 'work',
    dueDate: new Date().toISOString().split('T')[0], // Due Today
    subtasks: [
      { id: '1-1', title: 'Define premium HSL color tokens', isCompleted: true },
      { id: '1-2', title: 'Draft radial progress SVG designs', isCompleted: true },
      { id: '1-3', title: 'Add responsive desktop sidebar menu layouts', isCompleted: false },
    ],
    comments: [
      { id: 'c1', text: 'Checked colors against dark theme rules. Looks incredible!', createdAt: new Date(Date.now() - 3600000).toISOString() }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Team Roadmap Alignment Sprint',
    description: 'Set up weekly objectives, check team bandwidth constraints, and assign priority tags across features.',
    status: 'todo',
    priority: 'medium',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Due Tomorrow
    subtasks: [
      { id: '2-1', title: 'Invite team to calendar placeholder link', isCompleted: true },
      { id: '2-2', title: 'Synthesize product backlog feedback insights', isCompleted: false },
    ],
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Approve Pending Deployment PRs',
    description: 'CRITICAL: Review changes in deployment staging branch, optimize bundle asset loads, and run lint audits.',
    status: 'review',
    priority: 'critical',
    category: 'urgent',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Due Yesterday (Overdue)
    subtasks: [
      { id: '3-1', title: 'Inspect build output metrics', isCompleted: false },
    ],
    comments: [
      { id: 'c3', text: 'Staging is currently blocked by this PR review.', createdAt: new Date(Date.now() - 7200000).toISOString() }
    ],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Subscribe to Fitness Cardio Sessions',
    description: 'Join the group cardio workout routines. Bring running shoes and sports bottles.',
    status: 'completed',
    priority: 'low',
    category: 'health',
    dueDate: new Date(Date.now() + 259200000).toISOString().split('T')[0], // Due in 3 days
    subtasks: [],
    comments: [],
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

type ViewType = 'dashboard' | 'board' | 'list' | 'calendar';

function App() {
  // Loading from localStorage or using mock initial data
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zenflow_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved tasks", e);
      }
    }
    return INITIAL_TASKS;
  });

  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filtering states
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | 'all'>('all');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Theme support
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('zenflow_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return 'dark'; // Premium dark mode by default
  });

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus | undefined>(undefined);
  const [modalDefaultDueDate, setModalDefaultDueDate] = useState<string | undefined>(undefined);

  // Confetti Particle explosion toggle
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Apply dark theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('zenflow_theme', theme);
  }, [theme]);

  // Persist tasks list to localStorage
  useEffect(() => {
    localStorage.setItem('zenflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Create & Update Handler
  const handleSaveTask = (taskData: Partial<Task>) => {
    if (editingTask) {
      // Edit mode
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                ...taskData,
                updatedAt: new Date().toISOString(),
              } as Task
            : t
        )
      );
      // Trigger confetti if status changes to completed in edit
      if (taskData.status === 'completed' && editingTask.status !== 'completed') {
        setConfettiTrigger(c => c + 1);
      }
    } else {
      // Create mode
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: taskData.title || 'Untitled Task',
        description: taskData.description || '',
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        category: taskData.category || 'work',
        dueDate: taskData.dueDate || '',
        subtasks: taskData.subtasks || [],
        comments: taskData.comments || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      if (newTask.status === 'completed') {
        setConfettiTrigger(c => c + 1);
      }
    }
    setEditingTask(null);
  };

  // Status flow helper
  const handleStatusChange = (id: string, newStatus: TaskStatus) => {
    const originalTask = tasks.find((t) => t.id === id);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: newStatus, updatedAt: new Date().toISOString() }
          : t
      )
    );

    // Burst confetti when status moves to completed
    if (newStatus === 'completed' && originalTask && originalTask.status !== 'completed') {
      setConfettiTrigger((prev) => prev + 1);
    }
  };

  // Quick action completing tasks (e.g. from Dashboard)
  const handleQuickComplete = (id: string) => {
    handleStatusChange(id, 'completed');
  };

  const handleToggleComplete = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const newStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    handleStatusChange(id, newStatus);
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this task?")) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalDefaultStatus(undefined);
    setModalDefaultDueDate(undefined);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = (status?: TaskStatus, dueDate?: string) => {
    setEditingTask(null);
    setModalDefaultStatus(status);
    setModalDefaultDueDate(dueDate);
    setIsModalOpen(true);
  };

  // Clearing all filters
  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedPriority('all');
    setSearchQuery('');
  };

  const activeFiltersCount = 
    (selectedCategory !== 'all' ? 1 : 0) + 
    (selectedPriority !== 'all' ? 1 : 0) + 
    (searchQuery !== '' ? 1 : 0);

  // Compute final filtered tasks based on sidebar search & selectors
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || t.priority === selectedPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  return (
    <div className="min-h-screen pb-16 transition-colors duration-500" style={{backgroundColor: 'var(--bg-base)', color: 'var(--text-main)'}}>
      {/* Lightweight confetti overlay */}
      <Confetti trigger={confettiTrigger} />

      {/* Main Header / Navigation bar */}
      <header className="sticky top-0 z-40 w-full glass-panel mb-8">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Logo Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl flex items-center justify-center text-white shadow-lg" style={{background: 'linear-gradient(135deg, var(--primary) 0%, #9333ea 100%)', boxShadow: '0 4px 14px var(--primary-shadow)'}}>
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-gradient">
                ZenFlow
              </span>
            </div>

            {/* Mobile Actions (Visible only on mobile/tablet) */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl cursor-pointer transition-all hover:scale-105"
                style={{background: 'var(--card-bg)', border: '1px solid var(--card-border)', color: 'var(--text-muted)'}}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" style={{color: 'var(--primary)'}} />}
              </button>
              <button
                onClick={() => handleOpenCreateModal()}
                className="btn-primary p-2.5 rounded-xl cursor-pointer flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation View Selectors */}
          <nav className="zen-nav flex items-center gap-1 p-1 rounded-2xl self-center">
            {(['dashboard', 'board', 'list', 'calendar'] as const).map((view) => {
              const icons = {
                dashboard: <LayoutDashboard className="w-3.5 h-3.5" />,
                board: <KanbanSquare className="w-3.5 h-3.5" />,
                list: <ListTodo className="w-3.5 h-3.5" />,
                calendar: <CalendarDays className="w-3.5 h-3.5" />,
              };
              const labels = { dashboard: 'Dashboard', board: 'Board', list: 'List', calendar: 'Calendar' };
              const isActive = currentView === view;
              return (
                <button
                  key={view}
                  onClick={() => setCurrentView(view)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                    isActive ? 'active-tab' : ''
                  }`}
                  style={isActive ? {} : {color: 'var(--text-muted)'}}
                >
                  {icons[view]}
                  {labels[view]}
                </button>
              );
            })}
          </nav>

          {/* Desktop Search & Action Panel (Hidden on mobile) */}
          <div className="hidden md:flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{color: 'var(--text-muted)'}} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-2xl text-xs font-medium transition-all w-44 focus:w-56"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-main)',
                }}
              />
            </div>

            {/* Toggle filter drawer button */}
            <button
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className="p-2 rounded-xl cursor-pointer flex items-center gap-1 text-xs font-semibold transition-all hover:scale-105"
              style={{
                background: activeFiltersCount > 0 ? 'var(--primary-glow)' : 'var(--bg-surface)',
                border: `1px solid ${activeFiltersCount > 0 ? 'var(--primary)' : 'var(--card-border)'}`,
                color: activeFiltersCount > 0 ? 'var(--primary)' : 'var(--text-muted)',
              }}
              title="Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFiltersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-white text-[9px] font-bold" style={{background: 'var(--primary)'}}>
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl cursor-pointer transition-all hover:scale-105"
              style={{background: 'var(--bg-surface)', border: '1px solid var(--card-border)', color: 'var(--text-muted)'}}
              title="Toggle Theme"
            >
              {theme === 'dark'
                ? <Sun className="w-4 h-4 text-amber-400" />
                : <Moon className="w-4 h-4" style={{color: 'var(--primary)'}} />
              }
            </button>

            {/* Add Task Button */}
            <button
              onClick={() => handleOpenCreateModal()}
              className="btn-primary flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-2xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
        </div>
      </header>

      {/* Expanded filters drawer */}
      {showFiltersPanel && (
        <div className="max-w-6xl mx-auto px-4 mb-6 fade-in-up">
          <div className="glass-panel p-5 rounded-3xl flex flex-wrap items-center justify-between gap-4 relative">
            <button
              onClick={() => setShowFiltersPanel(false)}
              className="absolute top-3 right-3 cursor-pointer transition-colors"
              style={{color: 'var(--text-muted)'}}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-wrap items-center gap-6">
              {/* Category Filter */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest" style={{color: 'var(--text-muted)'}}>Category</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['all', 'work', 'personal', 'health', 'finance', 'urgent', 'shopping', 'other'].map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat as any)}
                        className="px-3 py-1 rounded-xl text-xs capitalize font-semibold transition-all cursor-pointer"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--bg-surface)',
                          color:      active ? 'white'          : 'var(--text-muted)',
                          border:     `1px solid ${active ? 'var(--primary)' : 'var(--card-border)'}`,
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Filter */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest" style={{color: 'var(--text-muted)'}}>Priority</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['all', 'low', 'medium', 'high', 'critical'].map((prio) => {
                    const active = selectedPriority === prio;
                    return (
                      <button
                        key={prio}
                        onClick={() => setSelectedPriority(prio as any)}
                        className="px-3 py-1 rounded-xl text-xs capitalize font-semibold transition-all cursor-pointer"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--bg-surface)',
                          color:      active ? 'white'          : 'var(--text-muted)',
                          border:     `1px solid ${active ? 'var(--primary)' : 'var(--card-border)'}`,
                        }}
                      >
                        {prio}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold hover:underline cursor-pointer flex-shrink-0 text-rose-500"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Dynamic View Panels */}
      <main className="max-w-6xl mx-auto px-4">
        {/* Helper message indicating active search filters */}
        {activeFiltersCount > 0 && currentView !== 'dashboard' && (
          <div className="mb-4 text-xs font-semibold text-slate-400 dark:text-zinc-500 px-1 flex justify-between items-center">
            <span>Filtered list displays {filteredTasks.length} out of {tasks.length} tasks</span>
            <button onClick={resetFilters} className="text-indigo-500 hover:underline cursor-pointer">Reset searches</button>
          </div>
        )}

        {/* Views Router */}
        {currentView === 'dashboard' && (
          <Dashboard 
            tasks={filteredTasks} 
            onQuickComplete={handleQuickComplete}
            onNavigateToView={setCurrentView}
          />
        )}
        
        {currentView === 'board' && (
          <TaskBoard
            tasks={filteredTasks}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
            onToggleComplete={handleToggleComplete}
            onAddTask={(status) => handleOpenCreateModal(status, undefined)}
          />
        )}

        {currentView === 'list' && (
          <TaskList
            tasks={filteredTasks}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {currentView === 'calendar' && (
          <TaskCalendar
            tasks={filteredTasks}
            onEdit={handleOpenEditModal}
            onAddTask={(dueDate) => handleOpenCreateModal(undefined, dueDate)}
          />
        )}
      </main>

      {/* Global Tasks Config Form Dialog Drawer */}
      <TaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        defaultStatus={modalDefaultStatus}
        defaultDueDate={modalDefaultDueDate}
      />
    </div>
  );
}

export default App;