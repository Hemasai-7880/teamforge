import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  UserPlus,
  Mail,
  GraduationCap,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Users,
} from 'lucide-react';
import teamService from '../services/teamService';

const SUGGESTED_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'UI/UX Designer',
  'Machine Learning Engineer',
  'Hardware Engineer',
  'Data Analyst',
  'QA Tester',
  'Technical Writer',
];

export default function AddMemberModal({ isOpen, onClose, project, onMemberInvited }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [role, setRole] = useState(project?.openRoles?.[0] || 'Frontend Developer');
  const [customRole, setCustomRole] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Debounced search for registered students
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setSelectedStudent(null);
      setError('');
      setSuccess('');
      return;
    }

    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setError('');
      try {
        const res = await teamService.searchStudents(searchQuery.trim());
        if (res.success) {
          setSearchResults(res.users || []);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, isOpen]);

  if (!isOpen || !project) return null;

  const currentMembersCount = project.membersCount || project.teamMembers?.length || 1;
  const isCapacityFull = currentMembersCount >= (project.maxTeamSize || 4);

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!selectedStudent) {
      setError('Please select a student to invite');
      return;
    }

    const finalRole = role === 'Other' ? customRole.trim() : role;
    if (!finalRole) {
      setError('Please specify a team role');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await teamService.inviteMember(project._id, {
        studentId: selectedStudent._id,
        studentEmail: selectedStudent.email,
        role: finalRole,
        message: message.trim() || undefined,
      });

      if (res.success) {
        setSuccess(`Invitation sent successfully to ${selectedStudent.name}!`);
        setTimeout(() => {
          if (onMemberInvited) onMemberInvited();
          onClose();
        }, 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Invite Team Member</h3>
              <p className="text-xs text-slate-500">
                Search students by college email, name, branch or skills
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

        {/* Capacity status banner */}
        <div className="mb-4 flex items-center justify-between px-3.5 py-2.5 bg-slate-50 rounded-xl text-xs border border-slate-100">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <Users className="w-4 h-4 text-indigo-500" />
            <span>Team Capacity:</span>
            <strong className="text-slate-900">
              {currentMembersCount} / {project.maxTeamSize || 4} Members
            </strong>
          </div>
          {isCapacityFull && (
            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
              Team is at Maximum Capacity
            </span>
          )}
        </div>

        {/* Error / Success Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-700">
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span className="font-medium">{success}</span>
          </div>
        )}

        <form onSubmit={handleSendInvite} className="space-y-4">
          {/* Student Search Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Search Registered Students
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Type name, email (e.g. arjun@college.edu), branch or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={isCapacityFull}
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
              {searching && (
                <Loader2 className="w-4 h-4 text-indigo-600 animate-spin absolute right-3 top-2.5" />
              )}
            </div>
          </div>

          {/* Search Results List */}
          {searchResults.length > 0 && !selectedStudent && (
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white shadow-xs">
              {searchResults.map((student) => (
                <div
                  key={student._id}
                  onClick={() => {
                    setSelectedStudent(student);
                    setSearchQuery('');
                  }}
                  className="p-3 hover:bg-indigo-50/60 cursor-pointer transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{student.name}</span>
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {student.branch} • Year {student.academicYear || 1}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{student.email}</span>
                      </div>
                      {student.skills && student.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {student.skills.slice(0, 3).map((sk, idx) => (
                            <span
                              key={idx}
                              className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Selected Student Card */}
          {selectedStudent && (
            <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {selectedStudent.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-indigo-950">{selectedStudent.name}</h4>
                    <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-100 px-1.5 py-0.2 rounded">
                      {selectedStudent.branch}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">{selectedStudent.email}</p>
                  {selectedStudent.skills && selectedStudent.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedStudent.skills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] bg-white border border-indigo-200 text-indigo-700 px-1.5 py-0.2 rounded font-medium"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="text-xs text-slate-400 hover:text-slate-600 p-1"
                title="Change student"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Role Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Assign Team Role *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                {SUGGESTED_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
                <option value="Other">Other (Custom Role)</option>
              </select>
            </div>

            {role === 'Other' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  Specify Custom Role *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Firmware Engineer"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            )}
          </div>

          {/* Personalized Message */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Personalized Invitation Note (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. We saw your skills in ROS 2 and would love your help developing the pathfinding subsystem!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white leading-relaxed"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !selectedStudent || isCapacityFull}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Invitation...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Send Invitation</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
