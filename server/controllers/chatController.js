import ChatMessage from '../models/ChatMessage.js';
import Team from '../models/Team.js';
import Project from '../models/Project.js';

// Helper to check if student is authorized team member
export const isUserTeamMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return false;

  // Project owner is automatically authorized
  if (project.owner.toString() === userId.toString()) return true;

  const team = await Team.findOne({ project: projectId });
  if (!team) return false;

  return team.members.some((m) => m.user.toString() === userId.toString());
};

// @desc    Get chat message history for project (Members only)
// @route   GET /api/chat/:projectId
// @access  Private
export const getChatHistory = async (req, res) => {
  try {
    const { projectId } = req.params;

    const authorized = await isUserTeamMember(projectId, req.user._id);
    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Only accepted team members can view project chat messages.',
      });
    }

    const messages = await ChatMessage.find({ project: projectId })
      .sort({ createdAt: 1 })
      .limit(100)
      .populate('sender', 'name email branch academicYear role');

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    console.error('[Get Chat History Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch chat history' });
  }
};

// @desc    Send chat message via REST fallback
// @route   POST /api/chat/:projectId
// @access  Private
export const sendMessageRest = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
    }

    const authorized = await isUserTeamMember(projectId, req.user._id);
    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Only accepted team members can send messages in project chat.',
      });
    }

    const message = await ChatMessage.create({
      project: projectId,
      sender: req.user._id,
      content: content.trim(),
    });

    const populated = await ChatMessage.findById(message._id).populate(
      'sender',
      'name email branch academicYear role'
    );

    return res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    console.error('[Send Message REST Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to send chat message' });
  }
};
