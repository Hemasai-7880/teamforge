import React, { useState } from 'react';
import {
  X,
  Calendar,
  Layers,
  Clock,
  User,
  GraduationCap,
  Tag,
  Edit3,
  Trash2,
  Users,
  MessageSquare,
  FileText,
} from 'lucide-react';
import TeamDirectory from './TeamDirectory';
import TeamChatPanel from './TeamChatPanel';

export default function ProjectDetailsModal({
  isOpen,
  onClose,
  project,
  onEdit,
  onDelete,
  onProjectUpdated,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'team' | 'chat'

  if (!isOpen || !project) return null;

  const formattedStart = project.startDate
    ? new Date(project.startDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Not set';

  const formattedDeadline = project.deadline
    ? new Date(project.deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Not set';

  const diffTime = project.deadline ? new Date(project.deadline) - new Date() : 0;
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {project.category}
                </span>
                <span className="text-[10px] font-bold capitalize px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {project.status}
                </span>
                {project.isPublic !== false && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                    Public
                  </span>
                )}
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">{project.title}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-4 border-b border-slate-200 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Overview & Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'team'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Team & Invitations</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'chat'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Team Chat</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="overflow-y-auto flex-1 mt-4 pr-1">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Timeline & Metadata bar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Start Date</span>
                  <p className="font-bold text-slate-700 mt-0.5">{formattedStart}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Submission Deadline</span>
                  <p className="font-bold text-slate-700 mt-0.5">{formattedDeadline}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Time Remaining</span>
                  <p
                    className={`font-extrabold mt-0.5 ${
                      daysLeft <= 3
                        ? 'text-rose-600'
                        : daysLeft <= 7
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due Today' : `${daysLeft} Days Left`}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Project Description & Objectives
                </h4>
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {project.description}
                </p>
              </div>

              {/* Tech Stack Tags */}
              {project.tags && project.tags.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Technology Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-lg"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Open Roles Needed */}
              {project.openRoles && project.openRoles.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Recruiting Roles
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.openRoles.map((role, i) => (
                      <span
                        key={i}
                        className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner Info and Management Actions */}
              {project.owner && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>
                      Project Lead: <strong className="text-slate-800">{project.owner.name}</strong> (
                      {project.owner.branch})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {onEdit && (
                      <button
                        onClick={() => {
                          onClose();
                          onEdit(project);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => {
                          onClose();
                          onDelete(project);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'team' && (
            <TeamDirectory
              projectId={project._id}
              project={project}
              onTeamUpdated={onProjectUpdated}
            />
          )}

          {activeTab === 'chat' && (
            <TeamChatPanel projectId={project._id} project={project} />
          )}
        </div>
      </div>
    </div>
  );
}
