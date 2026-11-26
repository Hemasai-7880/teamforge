import React, { useState, useEffect } from 'react';
import {
  Compass,
  Search,
  Filter,
  Users,
  Calendar,
  Layers,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  User,
  GraduationCap,
  Clock,
} from 'lucide-react';
import projectService from '../services/projectService';
import teamService from '../services/teamService';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All',
  'Academic Capstone',
  'Hackathon Project',
  'Coursework Assignment',
  'Lab Research',
  'Mini-project',
];

export default function ExploreProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyOpenSpots, setOnlyOpenSpots] = useState(false);

  // Join Request Modal state
  const [selectedProject, setSelectedProject] = useState(null);
  const [applyRole, setApplyRole] = useState('');
  const [applyMessage, setApplyMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  const fetchExploreProjects = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;

      const res = await projectService.getExplore(params);
      if (res.success) {
        setProjects(res.projects || []);
      }
    } catch (err) {
      console.error('Failed to load explore projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExploreProjects();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchExploreProjects();
  };

  const handleOpenApplyModal = (proj) => {
    setSelectedProject(proj);
    setApplyRole(proj.openRoles?.[0] || 'Contributor');
    setApplyMessage('');
    setModalError('');
    setModalSuccess('');
  };

  const handleSubmitJoinRequest = async (e) => {
    e.preventDefault();
    if (!applyRole.trim()) {
      setModalError('Please choose or enter a role');
      return;
    }

    setSubmitting(true);
    setModalError('');
    setModalSuccess('');

    try {
      const res = await teamService.requestToJoin(selectedProject._id, {
        role: applyRole.trim(),
        message: applyMessage.trim() || undefined,
      });

      if (res.success) {
        setModalSuccess('Your join request has been submitted to the project leader!');
        setTimeout(() => {
          setSelectedProject(null);
          fetchExploreProjects();
        }, 1400);
      }
    } catch (err) {
      setModalError(
        err.response?.data?.message || err.message || 'Failed to submit join request'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (onlyOpenSpots) {
      return (p.openSpots || 0) > 0;
    }
    return true;
  });

  return (
    <div className="pt-24 pb-16 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-indigo-200 mb-4">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>Project Discovery & Recruiting</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Discover Campus Projects Looking for Teammates
            </h1>
            <p className="mt-3 text-sm text-indigo-200 leading-relaxed">
              Find student teams working on capstones, robotics, web apps, and research.
              Explore open roles, review project tech stacks, and submit your join application.
            </p>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs mb-8 space-y-4">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search projects by title, description, or tech stack (e.g. ROS, React, AI)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Categories and Open Spots Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 shrink-0">
              <input
                type="checkbox"
                checked={onlyOpenSpots}
                onChange={(e) => setOnlyOpenSpots(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
              />
              <span>Only Projects with Open Spots</span>
            </label>
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
            <span className="text-xs font-semibold">Discovering student projects...</span>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 shadow-2xs">
            <Compass className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No public projects found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search criteria or domain filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((proj) => {
              const currentMembers = proj.memberCount || 1;
              const maxMembers = proj.maxTeamSize || 4;
              const openSpots = Math.max(0, maxMembers - currentMembers);
              const isFull = openSpots === 0;
              const isLeader = proj.isLeader;
              const isMember = proj.isMember;
              const hasPendingRequest = proj.hasPendingRequest;

              return (
                <div
                  key={proj._id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {proj.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isFull
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isFull ? 'Team Full' : `${openSpots} Spot${openSpots > 1 ? 's' : ''} Open`}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 line-clamp-1">
                      {proj.title}
                    </h3>

                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {proj.description}
                    </p>

                    {/* Open Roles */}
                    {proj.openRoles && proj.openRoles.length > 0 && (
                      <div className="mt-3.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Looking for
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {proj.openRoles.map((r, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tech Stack Tags */}
                    {proj.tags && proj.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {proj.tags.slice(0, 4).map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Leader details */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Lead: <strong className="text-slate-700">{proj.owner?.name}</strong></span>
                      </div>
                      <span>{proj.owner?.branch}</span>
                    </div>

                    {/* Capacity progress */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-indigo-500" />
                          <span>Team Capacity</span>
                        </span>
                        <span>
                          {currentMembers} / {maxMembers}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isFull ? 'bg-rose-500' : 'bg-indigo-600'
                          }`}
                          style={{
                            width: `${Math.min(100, (currentMembers / maxMembers) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-3 border-t border-slate-100">
                    {isLeader ? (
                      <div className="w-full py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl text-center">
                        Your Project (Leader)
                      </div>
                    ) : isMember ? (
                      <div className="w-full py-2 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl text-center border border-emerald-200">
                        Joined Member
                      </div>
                    ) : hasPendingRequest ? (
                      <div className="w-full py-2 bg-amber-50 text-amber-700 font-bold text-xs rounded-xl text-center border border-amber-200">
                        Join Request Pending
                      </div>
                    ) : isFull ? (
                      <div className="w-full py-2 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl text-center">
                        Team Roster Full
                      </div>
                    ) : (
                      <button
                        onClick={() => handleOpenApplyModal(proj)}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Request to Join</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Join Request Modal */}
        {selectedProject && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Request to Join Team
                    </h3>
                    <p className="text-xs text-slate-500">{selectedProject.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {modalError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span className="font-medium">{modalError}</span>
                </div>
              )}

              {modalSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="font-medium">{modalSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSubmitJoinRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                    Select or Specify Desired Role *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Frontend Developer, Computer Vision, QA"
                    value={applyRole}
                    onChange={(e) => setApplyRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                  {selectedProject.openRoles && selectedProject.openRoles.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-slate-400">Project open roles:</span>
                      {selectedProject.openRoles.map((r, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setApplyRole(r)}
                          className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded cursor-pointer"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                    Message to Project Lead *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe your relevant skills, past projects, coursework, and why you want to contribute..."
                    value={applyMessage}
                    onChange={(e) => setApplyMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white leading-relaxed"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Application</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
