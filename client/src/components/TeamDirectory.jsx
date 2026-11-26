import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Mail,
  GraduationCap,
  Calendar,
  Trash2,
  Edit2,
  Check,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import teamService from '../services/teamService';
import { useAuth } from '../context/AuthContext';
import AddMemberModal from './AddMemberModal';

const ROLES_LIST = [
  'Team Leader',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'UI/UX Designer',
  'Machine Learning Engineer',
  'Hardware Engineer',
  'Data Analyst',
  'QA Tester',
  'Technical Writer',
  'Core Contributor',
];

export default function TeamDirectory({ projectId, project, onTeamUpdated }) {
  const { user } = useAuth();
  const [teamData, setTeamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await teamService.getTeam(projectId);
      if (data.success) {
        setTeamData(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchTeam();
    }
  }, [projectId]);

  const isLeader =
    teamData?.isLeader ||
    (user?._id && (project?.owner?._id === user._id || project?.owner === user._id));

  // Role Update
  const handleRoleChange = async (memberUserId) => {
    if (!newRole) return;
    try {
      setActionLoading(true);
      const res = await teamService.updateMemberRole(projectId, memberUserId, newRole);
      if (res.success) {
        setSuccess('Member role updated successfully');
        setEditingRoleId(null);
        await fetchTeam();
        if (onTeamUpdated) onTeamUpdated();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update role');
    } finally {
      setActionLoading(false);
    }
  };

  // Remove Member
  const handleRemoveMember = async (memberUserId, memberName) => {
    if (!window.confirm(`Are you sure you want to remove ${memberName} from the team?`)) {
      return;
    }
    try {
      setActionLoading(true);
      const res = await teamService.removeMember(projectId, memberUserId);
      if (res.success) {
        setSuccess(`${memberName} was removed from the team`);
        await fetchTeam();
        if (onTeamUpdated) onTeamUpdated();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  // Cancel Invitation
  const handleCancelInvite = async (invitationId) => {
    try {
      setActionLoading(true);
      const res = await teamService.cancelInvitation(invitationId);
      if (res.success) {
        setSuccess('Invitation cancelled');
        await fetchTeam();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to cancel invitation');
    } finally {
      setActionLoading(false);
    }
  };

  // Respond to Join Request (Accept / Reject)
  const handleRespondJoinRequest = async (requestId, action) => {
    try {
      setActionLoading(true);
      const res = await teamService.respondToJoinRequest(requestId, action);
      if (res.success) {
        setSuccess(
          action === 'accept'
            ? 'Join request accepted! Student added to team.'
            : 'Join request rejected.'
        );
        await fetchTeam();
        if (onTeamUpdated) onTeamUpdated();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to process join request');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <span className="text-xs font-semibold">Loading team directory & invitations...</span>
      </div>
    );
  }

  const team = teamData?.team;
  const members = team?.members || [];
  const invitations = teamData?.invitations || [];
  const joinRequests = teamData?.joinRequests || [];
  const currentCount = teamData?.memberCount || members.length;
  const maxCapacity = teamData?.maxTeamSize || project?.maxTeamSize || 4;
  const isCapacityFull = currentCount >= maxCapacity;

  return (
    <div className="space-y-6">
      {/* Capacity & Actions Topbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h4 className="text-sm font-extrabold text-slate-900">Team Roster</h4>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isCapacityFull
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-indigo-100 text-indigo-700'
              }`}
            >
              {currentCount} / {maxCapacity} Members
            </span>
          </div>
          {/* Capacity Progress Bar */}
          <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCapacityFull ? 'bg-rose-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${Math.min(100, (currentCount / maxCapacity) * 100)}%` }}
            />
          </div>
        </div>

        {isLeader && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            disabled={isCapacityFull}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>
        )}
      </div>

      {/* Notifications / Alerts */}
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-rose-400 hover:text-rose-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-700">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-medium">{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="text-emerald-400 hover:text-emerald-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Members Grid / List */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Active Team Members ({members.length})
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {members.map((m) => {
            const memberUser = m.user || {};
            const isMe = user?._id === memberUser._id;
            const isMemberLeader =
              m.role === 'Team Leader' ||
              team?.leader?._id === memberUser._id ||
              team?.leader === memberUser._id;

            return (
              <div
                key={memberUser._id || m._id}
                className="p-4 bg-white border border-slate-200 rounded-xl hover:shadow-xs transition-all relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                        {memberUser.name ? memberUser.name.charAt(0) : '?'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-bold text-slate-900">
                            {memberUser.name}
                          </span>
                          {isMe && (
                            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-100">
                              You
                            </span>
                          )}
                          {isMemberLeader && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                              <Shield className="w-3 h-3 text-amber-600" />
                              Leader
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{memberUser.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Branch, Year & Skills */}
                  <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-600">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {memberUser.branch || 'Engineering'} • Year {memberUser.academicYear || 1}
                    </span>
                  </div>

                  {memberUser.skills && memberUser.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {memberUser.skills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Role and Leader Actions Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  {editingRoleId === memberUser._id ? (
                    <div className="flex items-center gap-1.5 w-full">
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="text-xs px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg flex-1 focus:ring-1 focus:ring-indigo-500"
                      >
                        {ROLES_LIST.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleRoleChange(memberUser._id)}
                        disabled={actionLoading}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                        title="Save"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingRoleId(null)}
                        className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-semibold text-indigo-700 bg-indigo-50/70 border border-indigo-100/60 px-2.5 py-1 rounded-lg">
                        {m.role || 'Member'}
                      </span>

                      {isLeader && !isMemberLeader && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingRoleId(memberUser._id);
                              setNewRole(m.role || 'Frontend Developer');
                            }}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Role"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemoveMember(memberUser._id, memberUser.name)}
                            disabled={actionLoading}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Remove from Team"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending Invitations Section (Visible to Leader) */}
      {isLeader && invitations.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Sent Invitations ({invitations.length})
            </h4>
            <span className="text-[11px] text-slate-400">Awaiting student response</span>
          </div>

          <div className="space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv._id}
                className="p-3 bg-amber-50/40 border border-amber-200/60 rounded-xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold text-xs flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {inv.recipient?.name || inv.recipientEmail}
                      </span>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100/70 px-2 py-0.2 rounded-full">
                        Role: {inv.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Sent on {new Date(inv.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleCancelInvite(inv._id)}
                  disabled={actionLoading}
                  className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel Invite
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Public Join Requests Section (Visible to Leader) */}
      {isLeader && joinRequests.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Join Requests ({joinRequests.length})
            </h4>
            <span className="text-[11px] text-indigo-600 font-semibold">
              Students wanting to join
            </span>
          </div>

          <div className="space-y-3">
            {joinRequests.map((req) => (
              <div
                key={req._id}
                className="p-4 bg-indigo-50/40 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {req.sender?.name}
                    </span>
                    <span className="text-[10px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.2 rounded">
                      {req.sender?.branch} • Year {req.sender?.academicYear}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.2 rounded-full">
                      Applied for: {req.role}
                    </span>
                  </div>
                  {req.message && (
                    <p className="text-xs text-slate-600 mt-1 italic">
                      "{req.message}"
                    </p>
                  )}
                  {req.sender?.skills && req.sender.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {req.sender.skills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] bg-white border border-indigo-200 text-indigo-700 px-1.5 py-0.2 rounded"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRespondJoinRequest(req._id, 'accept')}
                    disabled={actionLoading || isCapacityFull}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 rounded-lg shadow-2xs transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleRespondJoinRequest(req._id, 'reject')}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        project={{
          ...project,
          membersCount: currentCount,
          maxTeamSize: maxCapacity,
        }}
        onMemberInvited={async () => {
          await fetchTeam();
          if (onTeamUpdated) onTeamUpdated();
        }}
      />
    </div>
  );
}
