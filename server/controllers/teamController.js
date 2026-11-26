import Team from '../models/Team.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Invitation from '../models/Invitation.js';
import Notification from '../models/Notification.js';

// Helper to guarantee a Team document exists for a project
export const getOrCreateTeam = async (projectId, ownerId) => {
  let team = await Team.findOne({ project: projectId });
  if (!team) {
    const project = await Project.findById(projectId);
    team = await Team.create({
      name: `${project ? project.title : 'Project'} Team`,
      project: projectId,
      leader: ownerId,
      members: [
        {
          user: ownerId,
          role: 'Project Lead',
          joinedAt: new Date(),
        },
      ],
    });

    // Link team back to project
    await Project.findByIdAndUpdate(projectId, { team: team._id });
  }
  return team;
};

// @desc    Get team directory, members and status for a project
// @route   GET /api/teams/project/:projectId
// @access  Private
export const getProjectTeam = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).populate('owner', 'name email branch academicYear');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const team = await getOrCreateTeam(projectId, project.owner._id);

    const populatedTeam = await Team.findById(team._id)
      .populate('leader', 'name email branch academicYear skills')
      .populate('members.user', 'name email branch academicYear skills');

    const maxTeamSize = project.maxTeamSize || 4;
    const currentMemberCount = populatedTeam.members.length;
    const spotsAvailable = Math.max(0, maxTeamSize - currentMemberCount);
    const isFull = currentMemberCount >= maxTeamSize;

    const isLeader = project.owner._id.toString() === req.user._id.toString();
    const isMember = populatedTeam.members.some(
      (m) => m.user && m.user._id.toString() === req.user._id.toString()
    );

    // If leader, fetch pending invitations and join requests
    let pendingInvitations = [];
    let pendingJoinRequests = [];
    let userJoinRequest = null;

    if (isLeader) {
      pendingInvitations = await Invitation.find({
        project: projectId,
        type: 'invitation',
        status: 'pending',
      }).populate('recipient', 'name email branch academicYear skills');

      pendingJoinRequests = await Invitation.find({
        project: projectId,
        type: 'join_request',
        status: 'pending',
      }).populate('sender', 'name email branch academicYear skills');
    } else {
      // Check if current user has a pending join request
      userJoinRequest = await Invitation.findOne({
        project: projectId,
        sender: req.user._id,
        type: 'join_request',
        status: 'pending',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        team: populatedTeam,
        project: {
          _id: project._id,
          title: project.title,
          category: project.category,
          maxTeamSize,
          isPublic: project.isPublic,
          openRoles: project.openRoles,
        },
        capacity: {
          maxTeamSize,
          currentMemberCount,
          spotsAvailable,
          isFull,
        },
        userStatus: {
          isLeader,
          isMember,
          hasPendingJoinRequest: Boolean(userJoinRequest),
          userJoinRequest,
        },
        pendingInvitations,
        pendingJoinRequests,
      },
    });
  } catch (error) {
    console.error('[Get Team Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch team details', error: error.message });
  }
};

// @desc    Direct Add Member (Leader sends invitation)
// @route   POST /api/teams/project/:projectId/invite
// @access  Private
export const inviteMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { studentEmail, studentId, role, message } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Verify leader authorization
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the project leader can invite team members' });
    }

    const team = await getOrCreateTeam(projectId, project.owner);

    // Verify team capacity
    const maxTeamSize = project.maxTeamSize || 4;
    if (team.members.length >= maxTeamSize) {
      return res.status(400).json({
        success: false,
        message: `Team has reached its maximum capacity of ${maxTeamSize} members. Cannot invite more members.`,
      });
    }

    // Find student
    let targetStudent = null;
    if (studentId) {
      targetStudent = await User.findById(studentId);
    } else if (studentEmail) {
      targetStudent = await User.findOne({ email: studentEmail.toLowerCase().trim() });
    }

    if (!targetStudent) {
      return res.status(404).json({ success: false, message: 'Student not found with provided identifier' });
    }

    // Prevent inviting self
    if (targetStudent._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You are already the leader of this project' });
    }

    // Check if already a member
    const alreadyMember = team.members.some(
      (m) => m.user.toString() === targetStudent._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'Student is already a member of this team' });
    }

    // Check if already has a pending invitation
    const existingInvite = await Invitation.findOne({
      project: projectId,
      recipient: targetStudent._id,
      type: 'invitation',
      status: 'pending',
    });
    if (existingInvite) {
      return res.status(400).json({
        success: false,
        message: 'A pending invitation has already been sent to this student',
      });
    }

    const assignedRole = role ? role.trim() : 'Developer';

    // Create Invitation
    const invitation = await Invitation.create({
      project: projectId,
      team: team._id,
      sender: req.user._id,
      recipient: targetStudent._id,
      type: 'invitation',
      role: assignedRole,
      message: message || '',
      status: 'pending',
    });

    // Create Notification for invited student
    await Notification.create({
      recipient: targetStudent._id,
      sender: req.user._id,
      project: projectId,
      type: 'invitation_received',
      title: `Team Invitation: ${project.title}`,
      message: `${req.user.name} invited you to join "${project.title}" as ${assignedRole}.`,
      link: `/projects`,
    });

    const populatedInvite = await Invitation.findById(invitation._id)
      .populate('recipient', 'name email branch academicYear skills')
      .populate('project', 'title category');

    return res.status(201).json({
      success: true,
      message: `Invitation successfully sent to ${targetStudent.name}!`,
      data: populatedInvite,
    });
  } catch (error) {
    console.error('[Invite Member Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to send invitation', error: error.message });
  }
};

// @desc    Get student's received team invitations
// @route   GET /api/teams/invitations/my
// @access  Private
export const getMyInvitations = async (req, res) => {
  try {
    const invitations = await Invitation.find({
      recipient: req.user._id,
      type: 'invitation',
    })
      .populate('project', 'title description category deadline maxTeamSize')
      .populate('sender', 'name email branch academicYear')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    console.error('[Get My Invitations Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch invitations', error: error.message });
  }
};

// @desc    Respond to direct team invitation (Accept / Reject)
// @route   PUT /api/teams/invitations/:id/respond
// @access  Private
export const respondToInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action. Must be accept or reject' });
    }

    const invitation = await Invitation.findById(id).populate('project');
    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found' });
    }

    // Verify recipient authorization
    if (invitation.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to respond to this invitation' });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This invitation has already been ${invitation.status}`,
      });
    }

    const team = await Team.findById(invitation.team);
    const project = await Project.findById(invitation.project);

    if (action === 'accept') {
      // Re-verify team capacity before accepting
      const maxTeamSize = project?.maxTeamSize || 4;
      if (team.members.length >= maxTeamSize) {
        invitation.status = 'cancelled';
        invitation.respondedAt = new Date();
        await invitation.save();
        return res.status(400).json({
          success: false,
          message: 'Cannot accept invitation: Team has already reached its maximum capacity of members.',
        });
      }

      // Check if already in members
      const alreadyMember = team.members.some(
        (m) => m.user.toString() === req.user._id.toString()
      );
      if (!alreadyMember) {
        team.members.push({
          user: req.user._id,
          role: invitation.role,
          joinedAt: new Date(),
        });
        await team.save();
      }

      invitation.status = 'accepted';
      invitation.respondedAt = new Date();
      await invitation.save();

      // Notify project leader
      await Notification.create({
        recipient: invitation.sender,
        sender: req.user._id,
        project: invitation.project._id,
        type: 'invitation_accepted',
        title: `Invitation Accepted!`,
        message: `${req.user.name} accepted your invitation to join "${project.title}" as ${invitation.role}.`,
        link: `/projects`,
      });

      return res.status(200).json({
        success: true,
        message: `You have joined the team for "${project.title}"!`,
        data: invitation,
      });
    } else {
      // Reject
      invitation.status = 'rejected';
      invitation.respondedAt = new Date();
      await invitation.save();

      // Notify project leader
      await Notification.create({
        recipient: invitation.sender,
        sender: req.user._id,
        project: invitation.project._id,
        type: 'invitation_rejected',
        title: `Invitation Declined`,
        message: `${req.user.name} declined the invitation to join "${project.title}".`,
        link: `/projects`,
      });

      return res.status(200).json({
        success: true,
        message: 'Invitation declined.',
        data: invitation,
      });
    }
  } catch (error) {
    console.error('[Respond Invitation Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to process invitation response', error: error.message });
  }
};

// @desc    Cancel pending invitation (Leader action)
// @route   DELETE /api/teams/invitations/:id
// @access  Private
export const cancelInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const invitation = await Invitation.findById(id);

    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found' });
    }

    const project = await Project.findById(invitation.project);
    if (!project || project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only project leader can cancel invitations' });
    }

    invitation.status = 'cancelled';
    invitation.respondedAt = new Date();
    await invitation.save();

    return res.status(200).json({
      success: true,
      message: 'Invitation cancelled successfully',
      data: invitation,
    });
  } catch (error) {
    console.error('[Cancel Invitation Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to cancel invitation', error: error.message });
  }
};

// @desc    Submit public join request (Student requests to join)
// @route   POST /api/teams/project/:projectId/join-request
// @access  Private
export const requestToJoin = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { role, message } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!project.isPublic) {
      return res.status(400).json({ success: false, message: 'This project is not currently accepting public applications' });
    }

    const team = await getOrCreateTeam(projectId, project.owner);

    // Prevent project owner from joining
    if (project.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You are the leader of this project' });
    }

    // Check if already a member
    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'You are already a member of this team' });
    }

    // Check capacity
    const maxTeamSize = project.maxTeamSize || 4;
    if (team.members.length >= maxTeamSize) {
      return res.status(400).json({
        success: false,
        message: 'This team has already reached its maximum capacity. No new applications can be accepted.',
      });
    }

    // Check if duplicate pending join request
    const existingRequest = await Invitation.findOne({
      project: projectId,
      sender: req.user._id,
      type: 'join_request',
      status: 'pending',
    });
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending join request for this project',
      });
    }

    const assignedRole = role ? role.trim() : 'Collaborator';

    // Create Join Request
    const joinRequest = await Invitation.create({
      project: projectId,
      team: team._id,
      sender: req.user._id,
      recipient: project.owner,
      type: 'join_request',
      role: assignedRole,
      message: message ? message.trim() : '',
      status: 'pending',
    });

    // Notify project leader
    await Notification.create({
      recipient: project.owner,
      sender: req.user._id,
      project: projectId,
      type: 'join_request_received',
      title: `New Join Request for ${project.title}`,
      message: `${req.user.name} requested to join "${project.title}" as ${assignedRole}.`,
      link: `/projects`,
    });

    return res.status(201).json({
      success: true,
      message: 'Join request submitted to project leader!',
      data: joinRequest,
    });
  } catch (error) {
    console.error('[Request To Join Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to submit join request', error: error.message });
  }
};

// @desc    Respond to join request (Leader approves / rejects)
// @route   PUT /api/teams/join-requests/:id/respond
// @access  Private
export const respondToJoinRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action. Must be accept or reject' });
    }

    const joinRequest = await Invitation.findById(id).populate('sender', 'name email');
    if (!joinRequest) {
      return res.status(404).json({ success: false, message: 'Join request not found' });
    }

    const project = await Project.findById(joinRequest.project);
    if (!project || project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only project leader can review join requests' });
    }

    if (joinRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This join request has already been ${joinRequest.status}`,
      });
    }

    const team = await Team.findById(joinRequest.team);

    if (action === 'accept') {
      // Check capacity
      const maxTeamSize = project.maxTeamSize || 4;
      if (team.members.length >= maxTeamSize) {
        joinRequest.status = 'cancelled';
        joinRequest.respondedAt = new Date();
        await joinRequest.save();
        return res.status(400).json({
          success: false,
          message: 'Cannot approve: Team has already reached maximum capacity.',
        });
      }

      // Add student
      const alreadyMember = team.members.some(
        (m) => m.user.toString() === joinRequest.sender._id.toString()
      );
      if (!alreadyMember) {
        team.members.push({
          user: joinRequest.sender._id,
          role: joinRequest.role,
          joinedAt: new Date(),
        });
        await team.save();
      }

      joinRequest.status = 'accepted';
      joinRequest.respondedAt = new Date();
      await joinRequest.save();

      // Notify student
      await Notification.create({
        recipient: joinRequest.sender._id,
        sender: req.user._id,
        project: project._id,
        type: 'join_request_accepted',
        title: `Join Request Approved!`,
        message: `Congratulations! Your request to join "${project.title}" as ${joinRequest.role} was approved.`,
        link: `/projects`,
      });

      return res.status(200).json({
        success: true,
        message: `Approved ${joinRequest.sender.name} as ${joinRequest.role}!`,
        data: joinRequest,
      });
    } else {
      // Reject
      joinRequest.status = 'rejected';
      joinRequest.respondedAt = new Date();
      await joinRequest.save();

      // Notify student
      await Notification.create({
        recipient: joinRequest.sender._id,
        sender: req.user._id,
        project: project._id,
        type: 'join_request_rejected',
        title: `Join Request Update`,
        message: `Your request to join "${project.title}" was not approved at this time.`,
        link: `/explore`,
      });

      return res.status(200).json({
        success: true,
        message: `Application from ${joinRequest.sender.name} declined.`,
        data: joinRequest,
      });
    }
  } catch (error) {
    console.error('[Respond Join Request Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to process join request', error: error.message });
  }
};

// @desc    Update team member role
// @route   PUT /api/teams/project/:projectId/members/:userId/role
// @access  Private
export const updateMemberRole = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;

    if (!role || !role.trim()) {
      return res.status(400).json({ success: false, message: 'Role is required' });
    }

    const project = await Project.findById(projectId);
    if (!project || project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only project leader can update roles' });
    }

    const team = await Team.findOne({ project: projectId });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const member = team.members.find((m) => m.user.toString() === userId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found in this team' });
    }

    member.role = role.trim();
    await team.save();

    // Notify member
    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      project: projectId,
      type: 'role_updated',
      title: `Team Role Updated`,
      message: `Your role in "${project.title}" has been updated to "${role.trim()}".`,
      link: `/projects`,
    });

    return res.status(200).json({
      success: true,
      message: 'Member role updated successfully',
      data: member,
    });
  } catch (error) {
    console.error('[Update Role Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to update member role', error: error.message });
  }
};

// @desc    Remove team member
// @route   DELETE /api/teams/project/:projectId/members/:userId
// @access  Private
export const removeMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const project = await Project.findById(projectId);
    if (!project || project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only project leader can remove members' });
    }

    // Cannot remove project owner
    if (project.owner.toString() === userId) {
      return res.status(400).json({ success: false, message: 'Project leader cannot be removed from the team' });
    }

    const team = await Team.findOne({ project: projectId });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const initialLength = team.members.length;
    team.members = team.members.filter((m) => m.user.toString() !== userId);

    if (team.members.length === initialLength) {
      return res.status(404).json({ success: false, message: 'Member not found in team' });
    }

    await team.save();

    // Notify member
    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      project: projectId,
      type: 'member_removed',
      title: `Team Membership Update`,
      message: `You have been removed from the team for "${project.title}".`,
      link: `/explore`,
    });

    return res.status(200).json({
      success: true,
      message: 'Member removed from team successfully',
    });
  } catch (error) {
    console.error('[Remove Member Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to remove member', error: error.message });
  }
};
