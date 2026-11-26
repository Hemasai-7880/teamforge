import api from './api';

export const projectService = {
  // Fetch all projects with optional search & filters
  getAll: async (params = {}) => {
    const response = await api.get('/projects', { params });
    return response.data;
  },

  // Fetch single project by ID
  getById: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  // Create new project
  create: async (projectData) => {
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  // Update existing project
  update: async (id, projectData) => {
    const response = await api.put(`/projects/${id}`, projectData);
    return response.data;
  },

  // Delete project
  delete: async (id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  // Get dashboard metrics and upcoming deadlines
  getStats: async () => {
    const response = await api.get('/projects/stats');
    return response.data;
  },

  // Explore public projects with filter, search, and member stats
  getExplore: async (params = {}) => {
    const response = await api.get('/projects/explore', { params });
    return response.data;
  },
};

export default projectService;
