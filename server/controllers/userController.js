import User from '../models/User.js';

// @desc    Search registered students by name, email, or skills
// @route   GET /api/users/search?q=...
// @access  Private
export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    const searchRegex = new RegExp(q.trim(), 'i');

    // Find students matching query, exclude the requesting student
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { name: searchRegex },
        { email: searchRegex },
        { branch: searchRegex },
        { skills: { $in: [searchRegex] } },
      ],
    })
      .select('name email branch academicYear skills role')
      .limit(10);

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error('[Search Users Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to search students',
      error: error.message,
    });
  }
};
