import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle, Loader2, Tag, Layers, Sparkles } from 'lucide-react';

export default function ProjectModal({ isOpen, onClose, onSave, project = null }) {
  const isEditing = Boolean(project?._id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Academic Capstone',
    priority: 'medium',
    status: 'active',
    startDate: '',
    deadline: '',
    tagsString: '',
    maxTeamSize: 4,
    isPublic: true,
    openRolesString: 'Frontend Developer, Backend Developer',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        category: project.category || 'Academic Capstone',
        priority: project.priority || 'medium',
        status: project.status || 'active',
        startDate: project.startDate ? project.startDate.split('T')[0] : '',
        deadline: project.deadline ? project.deadline.split('T')[0] : '',
        tagsString: project.tags ? project.tags.join(', ') : '',
        maxTeamSize: project.maxTeamSize || 4,
        isPublic: project.isPublic !== undefined ? project.isPublic : true,
        openRolesString: project.openRoles ? project.openRoles.join(', ') : '',
      });
    } else {
      // Default dates: start today, deadline in 30 days
      const today = new Date();
      const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      setFormData({
        title: '',
        description: '',
        category: 'Academic Capstone',
        priority: 'medium',
        status: 'active',
        startDate: today.toISOString().split('T')[0],
        deadline: nextMonth.toISOString().split('T')[0],
        tagsString: 'React, Node.js, MongoDB',
        maxTeamSize: 4,
        isPublic: true,
        openRolesString: 'Frontend Developer, Backend Developer',
      });
    }
    setError('');
  }, [project, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Please provide a project title');
      return;
    }

    if (!formData.description.trim()) {
      setError('Please provide a project description');
      return;
    }

    if (!formData.deadline) {
      setError('Please set an academic deadline');
      return;
    }

    setLoading(true);

    try {
      const tags = formData.tagsString
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const openRoles = formData.openRolesString
        ? formData.openRolesString
            .split(',')
            .map((r) => r.trim())
            .filter((r) => r.length > 0)
        : [];

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        status: formData.status,
        startDate: formData.startDate || undefined,
        deadline: formData.deadline,
        tags,
        maxTeamSize: Number(formData.maxTeamSize) || 4,
        isPublic: Boolean(formData.isPublic),
        openRoles,
      };

      await onSave(payload, project?._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {isEditing ? 'Edit Academic Project' : 'Create New Academic Project'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'Update project details, timelines, and deliverables'
                  : 'Define scope, milestones, and student team objectives'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Project Title *
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. Autonomous Campus Delivery Rover"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                <option>Academic Capstone</option>
                <option>Hackathon Project</option>
                <option>Coursework Assignment</option>
                <option>Lab Research</option>
                <option>Mini-project</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                <option value="planning">Planning</option>
                <option value="active">Active (In Progress)</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Submission Deadline *
              </label>
              <input
                type="date"
                name="deadline"
                required
                value={formData.deadline}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Description & Objectives *
            </label>
            <textarea
              name="description"
              rows={4}
              required
              placeholder="Outline project objectives, methodology, hardware/software stack, and submission requirements..."
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Tech Stack & Topics (comma separated)
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                name="tagsString"
                placeholder="e.g. React, Node.js, ROS 2, Python, OpenCV"
                value={formData.tagsString}
                onChange={handleChange}
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Team Collaboration & Recruitment Settings */}
          <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                  Team Capacity & Recruitment
                </span>
                <p className="text-[11px] text-slate-500">
                  Configure maximum team size and open member recruitment
                </p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-700">Public for Discovery</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Maximum Team Size (2 - 10 students)
                </label>
                <input
                  type="number"
                  name="maxTeamSize"
                  min="2"
                  max="10"
                  value={formData.maxTeamSize}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Open Roles Wanted (comma separated)
                </label>
                <input
                  type="text"
                  name="openRolesString"
                  placeholder="e.g. Frontend, ML Engineer, UI Designer"
                  value={formData.openRolesString}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Project...</span>
                </>
              ) : (
                <span>{isEditing ? 'Save Changes' : 'Create Project'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
