import React from 'react';
import {
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Tag,
  User,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Users,
} from 'lucide-react';

export default function ProjectCard({ project, onEdit, onDelete, onView }) {
  const getDaysRemaining = (deadline) => {
    if (!deadline) return 0;
    const diffTime = new Date(deadline) - new Date();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysLeft = getDaysRemaining(project.deadline);

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'high':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'medium':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'planning':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'completed':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'on-hold':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formattedDeadline = project.deadline
    ? new Date(project.deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No deadline';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between overflow-hidden group">
      <div className="p-5 sm:p-6">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {project.category}
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[11px] font-bold capitalize px-2 py-0.5 rounded-full border ${getPriorityStyle(
                project.priority
              )}`}
            >
              {project.priority}
            </span>
            <span
              className={`text-[11px] font-bold capitalize px-2 py-0.5 rounded-full border ${getStatusStyle(
                project.status
              )}`}
            >
              {project.status}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onView && onView(project)}
          className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer line-clamp-1"
        >
          {project.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
          {project.description}
        </p>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {project.tags.slice(0, 4).map((tag, i) => (
              <span
                key={i}
                className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
              >
                #{tag}
              </span>
            ))}
            {project.tags.length > 4 && (
              <span className="text-[10px] text-slate-400 self-center">
                +{project.tags.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Team Collaboration info */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5 font-medium">
            <Users className="w-3.5 h-3.5 text-indigo-500" />
            <span>Max Team: {project.maxTeamSize || 4} students</span>
          </span>
          {project.isPublic !== false && (
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              Open Team
            </span>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
        {/* Deadline countdown */}
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-600 font-medium">{formattedDeadline}</span>
          {project.status !== 'completed' && (
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                daysLeft <= 3
                  ? 'bg-rose-100 text-rose-700'
                  : daysLeft <= 7
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due Today' : `${daysLeft}d left`}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(project)}
            title="Edit project"
            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(project)}
            title="Delete project"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
