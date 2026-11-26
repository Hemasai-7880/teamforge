import Project from '../models/Project.js';
import Team from '../models/Team.js';
import Invitation from '../models/Invitation.js';

// @desc    Get all projects for authenticated student
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
  try {
    const { status, search, priority } = req.query;
    
    // Find projects owned by current user
    const query = { owner: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: searchRegex }, { description: searchRegex }, { category: searchRegex }];
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email branch academicYear')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error('[Get Projects Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
      error: error.message,
    });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate(
      'owner',
      'name email branch academicYear'
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check ownership / view permission
    if (project.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this project',
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('[Get Project By ID Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve project details',
      error: error.message,
    });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      status,
      startDate,
      deadline,
      tags,
    } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project title is required',
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project description is required',
      });
    }

    if (!deadline) {
      return res.status(400).json({
        success: false,
        message: 'Project deadline is required',
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      owner: req.user._id,
      category: category || 'Academic Capstone',
      priority: priority || 'medium',
      status: status || 'active',
      startDate: startDate || Date.now(),
      deadline,
      tags: Array.isArray(tags) ? tags : [],
    });

    const populatedProject = await Project.findById(project._id).populate(
      'owner',
      'name email branch academicYear'
    );

    return res.status(201).json({
      success: true,
      message: 'Project created successfully!',
      data: populatedProject,
    });
  } catch (error) {
    console.error('[Create Project Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create project',
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Verify ownership
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: only project owner can update this project',
      });
    }

    const {
      title,
      description,
      category,
      priority,
      status,
      startDate,
      deadline,
      tags,
    } = req.body;

    if (title) project.title = title.trim();
    if (description) project.description = description.trim();
    if (category) project.category = category;
    if (priority) project.priority = priority;
    if (status) project.status = status;
    if (startDate) project.startDate = startDate;
    if (deadline) project.deadline = deadline;
    if (tags) project.tags = Array.isArray(tags) ? tags : [];

    await project.save();

    const updatedProject = await Project.findById(project._id).populate(
      'owner',
      'name email branch academicYear'
    );

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully!',
      data: updatedProject,
    });
  } catch (error) {
    console.error('[Update Project Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update project',
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Verify ownership
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: only project owner can delete this project',
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully!',
      projectId: req.params.id,
    });
  } catch (error) {
    console.error('[Delete Project Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error.message,
    });
  }
};

// @desc    Get dashboard metrics & upcoming deadlines
// @route   GET /api/projects/stats
// @access  Private
export const getProjectStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Counts
    const totalProjects = await Project.countDocuments({ owner: userId });
    const activeProjects = await Project.countDocuments({ owner: userId, status: 'active' });
    const completedProjects = await Project.countDocuments({ owner: userId, status: 'completed' });
    const planningProjects = await Project.countDocuments({ owner: userId, status: 'planning' });

    // Upcoming deadlines (due in the future, not yet completed, sorted closest first)
    const upcomingDeadlines = await Project.find({
      owner: userId,
      status: { $ne: 'completed' },
      deadline: { $gte: new Date() },
    })
      .sort({ deadline: 1 })
      .limit(4)
      .select('title category deadline priority status');

    // Recent projects
    const recentProjects = await Project.find({ owner: userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate('owner', 'name email');

    return res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        activeProjects,
        completedProjects,
        planningProjects,
      },
      upcomingDeadlines,
      recentProjects,
    });
  } catch (error) {
    console.error('[Project Stats Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to calculate project statistics',
    });
  }
};

// @desc    Explore public projects for student recruitment
// @route   GET /api/projects/explore
// @access  Private
export const getExploreProjects = async (req, res) => {
  try {
    const { search, category, openSpotsOnly } = req.query;

    const query = {
      isPublic: true,
      status: { $ne: 'completed' },
    };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } },
        { openRoles: { $in: [searchRegex] } },
      ];
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email branch academicYear skills')
      .sort({ createdAt: -1 });

    const currentUserId = req.user._id.toString();

    // Enrich each project with team capacity & current user status
    const enrichedProjects = await Promise.all(
      projects.map(async (proj) => {
        const team = await Team.findOne({ project: proj._id });
        const members = team ? team.members : [];
        const memberCount = members.length || 1; // At least leader
        const maxTeamSize = proj.maxTeamSize || 4;
        const spotsAvailable = Math.max(0, maxTeamSize - memberCount);

        const isOwner = proj.owner._id.toString() === currentUserId;
        const isMember = members.some((m) => m.user.toString() === currentUserId);

        const pendingRequest = await Invitation.findOne({
          project: proj._id,
          sender: req.user._id,
          type: 'join_request',
          status: 'pending',
        });

        return {
          ...proj.toJSON(),
          team: {
            memberCount,
            maxTeamSize,
            spotsAvailable,
            isFull: memberCount >= maxTeamSize,
          },
          userStatus: {
            isOwner,
            isMember: isOwner || isMember,
            hasPendingJoinRequest: Boolean(pendingRequest),
            pendingRequestId: pendingRequest?._id || null,
          },
        };
      })
    );

    // Filter by open spots if requested
    const filtered = openSpotsOnly === 'true'
      ? enrichedProjects.filter((p) => p.team.spotsAvailable > 0)
      : enrichedProjects;

    return res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('[Explore Projects Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to explore projects',
      error: error.message,
    });
  }
};
