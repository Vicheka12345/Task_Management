import type { Task, TaskPriority, TaskCategory, TaskStatus, SubTask, TaskComment } from '../types/task';
import { X, Plus, Trash2, CheckSquare, MessageSquare, Save, CornerDownRight } from 'lucide-react';
import React, { useState, useEffect } from 'react';

interface TaskModalProps {
  task: Task | null; // Null means creating new task
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  defaultStatus?: TaskStatus;
  defaultDueDate?: string;
}

export const TaskModal = ({
  task,
  isOpen,
  onClose,
  onSave,
  defaultStatus,
  defaultDueDate
}: TaskModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('work');
  const [dueDate, setDueDate] = useState('');
  
  // Subtasks state
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Comments state
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Hydrate fields if editing
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority);
      setCategory(task.category);
      setDueDate(task.dueDate || '');
      setSubtasks(task.subtasks || []);
      setComments(task.comments || []);
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus || 'todo');
      setPriority('medium');
      setCategory('work');
      setDueDate(defaultDueDate || '');
      setSubtasks([]);
      setComments([]);
    }
  }, [task, isOpen, defaultStatus, defaultDueDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      category,
      dueDate,
      subtasks,
      comments,
    });
    onClose();
  };

  // Subtask handlers
  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const newSub: SubTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newSubtaskTitle.trim(),
      isCompleted: false,
    };
    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((s) => (s.id === id ? { ...s, isCompleted: !s.isCompleted } : s))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  // Comment handlers
  const handleAddComment = () => {
    if (!newCommentText.trim()) return;
    const newCom: TaskComment = {
      id: Math.random().toString(36).substr(2, 9),
      text: newCommentText.trim(),
      createdAt: new Date().toISOString(),
    };
    setComments([newCom, ...comments]); // Put latest comments at the top
    setNewCommentText('');
  };

  const handleDeleteComment = (id: string) => {
    setComments(comments.filter((c) => c.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Dialog Body */}
      <div className="relative w-full max-w-2xl max-h-[90vh] glass-panel bg-white/95 dark:bg-zinc-900/95 border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-zinc-800/80">
          <h3 className="font-extrabold text-xl text-slate-800 dark:text-zinc-100">
            {task ? 'Edit Task Settings' : 'Create New Task'}
          </h3>
          
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Task Title</label>
            <input
              type="text"
              required
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-100 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all"
            />
          </div>

          {/* Description input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Description</label>
            <textarea
              placeholder="Add details, notes or guidelines..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
            />
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status & Priority */}
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 text-sm font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 text-sm font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Category & Due Date */}
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 text-sm font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="health">Health</option>
                  <option value="finance">Finance</option>
                  <option value="urgent">Urgent</option>
                  <option value="shopping">Shopping</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 text-sm font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="border-t border-slate-100 dark:border-zinc-800/60 pt-4 space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1">
              <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
              Subtasks Checklist
            </label>

            {/* Subtask Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Add checklist item..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSubtask())}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200 dark:border-zinc-850 text-slate-800 dark:text-zinc-200 text-xs focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="p-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Subtasks Checklist */}
            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
              {subtasks.length === 0 ? (
                <p className="text-[11px] text-slate-400 dark:text-zinc-500 italic pl-1">No checklist items added.</p>
              ) : (
                subtasks.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 dark:bg-zinc-800/20 border border-slate-100/50 dark:border-zinc-800/40 group">
                    <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={sub.isCompleted}
                        onChange={() => handleToggleSubtask(sub.id)}
                        className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500 border-slate-300 dark:border-zinc-700 cursor-pointer"
                      />
                      <span className={`text-xs truncate text-slate-700 dark:text-zinc-300 ${sub.isCompleted ? 'line-through text-slate-400 dark:text-zinc-550' : ''}`}>
                        {sub.title}
                      </span>
                    </label>
                    
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-rose-500 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Comments Section (Rendered only when editing an existing task) */}
          {task && (
            <div className="border-t border-slate-100 dark:border-zinc-800/60 pt-4 space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                Comments & Notes
              </label>

              {/* Comment Input */}
              <div className="flex gap-2 items-start">
                <textarea
                  placeholder="Leave a comment or note..."
                  rows={1}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200 dark:border-zinc-850 text-slate-800 dark:text-zinc-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  className="p-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors cursor-pointer"
                >
                  <CornerDownRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Comments list */}
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 italic pl-1">No comments yet.</p>
                ) : (
                  comments.map((com) => (
                    <div key={com.id} className="p-2.5 rounded-xl bg-slate-50/50 dark:bg-zinc-800/20 border border-slate-100/50 dark:border-zinc-800/40 flex flex-col gap-1 relative group">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                          {new Date(com.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(com.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-rose-500 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                        {com.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </form>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-850/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {task ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
};
