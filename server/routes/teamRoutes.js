import express from 'express';
import {
  getProjectTeam,
  inviteMember,
  getMyInvitations,
  respondToInvitation,
  cancelInvitation,
  requestToJoin,
  respondToJoinRequest,
  updateMemberRole,
  removeMember,
} from '../controllers/teamController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Team Directory & project team info
router.get('/project/:projectId', getProjectTeam);

// Direct Invite Member
router.post('/project/:projectId/invite', inviteMember);

// Student Invitations
router.get('/invitations/my', getMyInvitations);
router.put('/invitations/:id/respond', respondToInvitation);
router.delete('/invitations/:id', cancelInvitation);

// Public Join Requests
router.post('/project/:projectId/join-request', requestToJoin);
router.put('/join-requests/:id/respond', respondToJoinRequest);

// Role & Member Management
router.put('/project/:projectId/members/:userId/role', updateMemberRole);
router.delete('/project/:projectId/members/:userId', removeMember);

export default router;
