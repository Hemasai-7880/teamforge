import api from './api';

export const teamService = {
  // Get team directory, members, capacity, and requests for a project
  getTeam: async (projectId) => {
    const res = await api.get(`/teams/project/${projectId}`);
    return res.data;
  },

  // Leader directly invites student by email or ID
  inviteMember: async (projectId, { studentEmail, studentId, role, message }) => {
    const res = await api.post(`/teams/project/${projectId}/invite`, {
      studentEmail,
      studentId,
      role,
      message,
    });
    return res.data;
  },

  // Student fetches their received invitations
  getMyInvitations: async () => {
    const res = await api.get('/teams/invitations/my');
    return res.data;
  },

  // Student accepts or rejects an invitation
  respondToInvitation: async (invitationId, action) => {
    const res = await api.put(`/teams/invitations/${invitationId}/respond`, { action });
    return res.data;
  },

  // Leader cancels a pending invitation
  cancelInvitation: async (invitationId) => {
    const res = await api.delete(`/teams/invitations/${invitationId}`);
    return res.data;
  },

  // Student requests to join a public project
  requestToJoin: async (projectId, { role, message }) => {
    const res = await api.post(`/teams/project/${projectId}/join-request`, { role, message });
    return res.data;
  },

  // Leader approves or rejects a join request
  respondToJoinRequest: async (requestId, action) => {
    const res = await api.put(`/teams/join-requests/${requestId}/respond`, { action });
    return res.data;
  },

  // Leader updates member role
  updateMemberRole: async (projectId, userId, role) => {
    const res = await api.put(`/teams/project/${projectId}/members/${userId}/role`, { role });
    return res.data;
  },

  // Leader removes member from team
  removeMember: async (projectId, userId) => {
    const res = await api.delete(`/teams/project/${projectId}/members/${userId}`);
    return res.data;
  },

  // Search students by name, email, branch or skills
  searchStudents: async (query) => {
    const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
    return res.data;
  },
};

export default teamService;
