import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a project title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a project description'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    category: {
      type: String,
      enum: ['Academic Capstone', 'Hackathon Project', 'Coursework Assignment', 'Lab Research', 'Mini-project'],
      default: 'Academic Capstone',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'completed', 'on-hold'],
      default: 'active',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      required: [true, 'Please provide a project deadline date'],
    },
    tags: {
      type: [String],
      default: [],
    },
    maxTeamSize: {
      type: Number,
      default: 4,
      min: [2, 'Team capacity must be at least 2'],
      max: [10, 'Team capacity cannot exceed 10'],
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    openRoles: {
      type: [String],
      default: ['Frontend Developer', 'Backend Developer', 'UI/UX Designer'],
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for calculating days remaining
projectSchema.virtual('daysRemaining').get(function () {
  if (!this.deadline) return 0;
  const diffTime = new Date(this.deadline) - new Date();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

projectSchema.set('toJSON', { virtuals: true });
projectSchema.set('toObject', { virtuals: true });

const Project = mongoose.model('Project', projectSchema);

export default Project;
