import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import projectService from '../services/projectService';
import teamService from '../services/teamService';
import ProjectModal from '../components/ProjectModal';
import {
  Layers,
  LogOut,
  User,
  GraduationCap,
  Calendar,
  Mail,
  FolderKanban,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Plus,
  AlertCircle,
  FolderOpen,
  ChevronRight,
  Activity,
  CheckSquare,
  UserPlus,
  Check,
  X,
  Users,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [statsData, setStatsData] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState('');
  const [inviteLoadingId, setInviteLoadingId] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await projectService.getStats();
      if (res.success) {
        setStatsData(res);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      const res = await teamService.getMyInvitations();
      if (res.success) {
        setInvitations(res.invitations || []);
      }
    } catch (err) {
      console.error('Failed to load pending invitations:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchInvitations();
  }, []);

  const handleRespondInvitation = async (invitationId, action) => {
    try {
      setInviteLoadingId(invitationId);
      const res = await teamService.respondToInvitation(invitationId, action);
      if (res.success) {
        setInviteFeedback(
          action === 'accept'
            ? 'Awesome! You joined the project team.'
            : 'Invitation declined.'
        );
        // Refresh invitations list and dashboard stats to show newly joined project
        await fetchInvitations();
        await fetchStats();
        setTimeout(() => setInviteFeedback(''), 4000);
      }
    } catch (err) {
      setInviteFeedback(err.response?.data?.message || 'Failed to respond to invitation');
      setTimeout(() => setInviteFeedback(''), 4000);
    } finally {
      setInviteLoadingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateProject = async (formData) => {
    await projectService.create(formData);
    fetchStats();
  };

  const stats = statsData?.stats || {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    planningProjects: 0,
  };

  const upcomingDeadlines = statsData?.upcomingDeadlines || [];
  const recentProjects = statsData?.recentProjects || [];

  return (
    <div className="pt-24 pb-16 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-md shadow-indigo-500/20">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Welcome, {user?.name || 'Student'}!
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Active Session
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mt-2">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {user?.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                    {user?.branch}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {user?.academicYear}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all hover:translate-y-[-1px] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Project</span>
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Invite Action Feedback Alert */}
        {inviteFeedback && (
          <div className="mb-6 p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-900 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>{inviteFeedback}</span>
            </div>
            <button
              onClick={() => setInviteFeedback('')}
              className="text-indigo-400 hover:text-indigo-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Pending Project Invitations Section */}
        {invitations.length > 0 && (
          <div className="bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-indigo-50/90 border border-indigo-200/90 rounded-2xl p-6 mb-8 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Pending Project Invitations ({invitations.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    You have been invited to collaborate on student academic projects
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {invitations.map((inv) => (
                <div
                  key={inv._id}
                  className="bg-white border border-indigo-100 rounded-xl p-4 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {inv.project?.category || 'Project'}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">
                          {inv.project?.title}
                        </h4>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                        Role: {inv.role}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {inv.project?.description}
                    </p>

                    {inv.message && (
                      <div className="mt-2.5 p-2.5 bg-slate-50 rounded-lg text-xs text-slate-600 italic border border-slate-100">
                        "{inv.message}"
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Invited by <strong className="text-slate-700">{inv.sender?.name}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleRespondInvitation(inv._id, 'reject')}
                      disabled={inviteLoadingId === inv._id}
                      className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleRespondInvitation(inv._id, 'accept')}
                      disabled={inviteLoadingId === inv._id}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-2xs transition-all cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Accept & Join Team</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dashboard Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Total Projects
              </span>
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2.5">{stats.totalProjects}</p>
            <Link
              to="/projects"
              className="text-xs text-indigo-600 font-semibold hover:underline mt-2 inline-flex items-center gap-1"
            >
              <span>Manage all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Active Projects
              </span>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-600 mt-2.5">{stats.activeProjects}</p>
            <p className="text-xs text-slate-500 mt-2">In active development</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Planning Phase
              </span>
              <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-sky-600 mt-2.5">{stats.planningProjects}</p>
            <p className="text-xs text-slate-500 mt-2">Proposal / scope review</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Completed
              </span>
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-purple-600 mt-2.5">
              {stats.completedProjects}
            </p>
            <p className="text-xs text-slate-500 mt-2">Evaluated & archived</p>
          </div>
        </div>

        {/* Two-Column Layout: Recent Projects + Upcoming Deadlines */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Left Column: Recent Projects (2 cols wide on lg) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Recent Projects</h3>
              </div>
              <Link
                to="/projects"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                View All Projects &rarr;
              </Link>
            </div>

            {recentProjects.length === 0 ? (
              <div className="py-10 text-center text-slate-500">
                <FolderOpen className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs">No projects created yet.</p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
                >
                  + Create your first project
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentProjects.map((proj) => {
                  const deadlineDiff = proj.deadline
                    ? Math.ceil((new Date(proj.deadline) - new Date()) / (1000 * 60 * 60 * 24))
                    : 0;

                  return (
                    <div
                      key={proj._id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-slate-50/50 px-2 rounded-lg transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {proj.category}
                          </span>
                          <span
                            className={`text-[10px] font-bold capitalize px-2 py-0.5 rounded ${
                              proj.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : proj.status === 'completed'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {proj.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1 group-hover:text-indigo-600 transition-colors">
                          {proj.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 text-xs shrink-0">
                        <span className="text-slate-500 font-medium">
                          {proj.deadline
                            ? new Date(proj.deadline).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })
                            : ''}
                        </span>
                        {proj.status !== 'completed' && (
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              deadlineDiff <= 3
                                ? 'bg-rose-100 text-rose-700'
                                : deadlineDiff <= 7
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {deadlineDiff < 0
                              ? 'Overdue'
                              : deadlineDiff === 0
                              ? 'Due Today'
                              : `${deadlineDiff}d left`}
                          </span>
                        )}
                        <Link
                          to="/projects"
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                          title="Open in Projects"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Upcoming Deadlines Radar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Deadline Radar</h3>
              </div>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                Live
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="py-10 text-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
                <p className="text-xs font-semibold text-slate-700">All caught up!</p>
                <p className="text-[11px] text-slate-400 mt-1">No pending project deadlines approaching.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.map((dl) => {
                  const daysLeft = Math.ceil(
                    (new Date(dl.deadline) - new Date()) / (1000 * 60 * 60 * 24)
                  );

                  return (
                    <div
                      key={dl._id}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                        daysLeft <= 3
                          ? 'bg-rose-50/60 border-rose-200'
                          : daysLeft <= 7
                          ? 'bg-amber-50/60 border-amber-200'
                          : 'bg-indigo-50/40 border-indigo-100'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                          {dl.category}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
                          {dl.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Target:{' '}
                          {new Date(dl.deadline).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            daysLeft <= 3
                              ? 'bg-rose-200 text-rose-800'
                              : daysLeft <= 7
                              ? 'bg-amber-200 text-amber-800'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {daysLeft < 0
                            ? 'Overdue'
                            : daysLeft === 0
                            ? 'Today'
                            : `${daysLeft} Days`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Phase 3 Status Banner */}
        <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-md shadow-indigo-600/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold">Phase 3: Project Management Active</h4>
              <p className="text-xs text-indigo-100 mt-0.5">
                Full CRUD enabled: create, update, filter, delete, and track academic deadlines.
              </p>
            </div>
          </div>
          <Link
            to="/projects"
            className="px-4 py-2 text-xs font-bold bg-white text-indigo-900 hover:bg-slate-100 rounded-xl transition-all shrink-0"
          >
            Go to Projects Board &rarr;
          </Link>
        </div>
      </div>

      {/* Quick Create Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateProject}
      />
    </div>
  );
}
