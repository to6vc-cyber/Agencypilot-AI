const API_BASE = '/api';
const TOKEN_KEY = 'agencypilot_token';

class ApiService {
  getAuthHeaders() {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...this.getAuthHeaders(),
      ...options.headers
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    // Handle blob responses (exports)
    if (options.responseType === 'blob') {
      if (!response.ok) throw new Error('Request failed');
      return response.blob();
    }
    if (options.responseType === 'text') {
      if (!response.ok) throw new Error('Request failed');
      return response.text();
    }

    const data = await response.json();

    // Auto logout on 401
    if (response.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('agencypilot_user');
      window.location.href = '/login';
      throw new Error(data.error || 'Session expired');
    }

    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  // Auth
  async login(email, password) { return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); }
  async signup(data) { return this.request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }); }
  async getMe() { return this.request('/auth/me'); }
  async updateProfile(data) { return this.request('/auth/me', { method: 'PUT', body: JSON.stringify(data) }); }
  async updatePassword(data) { return this.request('/auth/me/password', { method: 'PATCH', body: JSON.stringify(data) }); }

  // Clients
  async getClients() { return this.request('/clients'); }
  async getClient(id) { return this.request(`/clients/${id}`); }
  async createClient(data) { return this.request('/clients', { method: 'POST', body: JSON.stringify(data) }); }
  async updateClient(id, data) { return this.request(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
  async deleteClient(id) { return this.request(`/clients/${id}`, { method: 'DELETE' }); }

  // Strategies
  async getStrategies(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/strategies${qs ? '?' + qs : ''}`);
  }
  async getStrategy(id) { return this.request(`/strategies/${id}`); }
  async generateStrategy(clientId) { return this.request(`/strategies/generate/${clientId}`, { method: 'POST' }); }
  async getStrategyStatus(id) { return this.request(`/strategies/status/${id}`); }
  async deleteStrategy(id) { return this.request(`/strategies/${id}`, { method: 'DELETE' }); }

  // Calendars
  async getCalendars(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/calendars${qs ? '?' + qs : ''}`);
  }
  async getCalendar(id) { return this.request(`/calendars/${id}`); }

  // Posts
  async getPosts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/posts${qs ? '?' + qs : ''}`);
  }
  async updatePost(id, data) { return this.request(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  async updatePostStatus(id, status) { return this.request(`/posts/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); }

  // Deliverables
  async getDeliverables(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/deliverables${qs ? '?' + qs : ''}`);
  }
  async createDeliverable(data) { return this.request('/deliverables', { method: 'POST', body: JSON.stringify(data) }); }
  async updateDeliverableStatus(id, status) { return this.request(`/deliverables/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); }

  // Reports
  async getReports(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/reports${qs ? '?' + qs : ''}`);
  }
  async getReport(id) { return this.request(`/reports/${id}`); }
  async createReport(data) { return this.request('/reports', { method: 'POST', body: JSON.stringify(data) }); }

  // AI
  async generateCaptions(data) { return this.request('/ai/captions', { method: 'POST', body: JSON.stringify(data) }); }
  async generateMarketResearch(clientId) { return this.request('/ai/market-research', { method: 'POST', body: JSON.stringify({ clientId }) }); }
  async generateCompetitorAnalysis(clientId) { return this.request('/ai/competitor-analysis', { method: 'POST', body: JSON.stringify({ clientId }) }); }
  async generatePitch(clientId) { return this.request('/ai/pitch', { method: 'POST', body: JSON.stringify({ clientId }) }); }
  async generateTrends(clientId) { return this.request('/ai/trends', { method: 'POST', body: JSON.stringify({ clientId }) }); }

  // Team
  async getTeamMembers() { return this.request('/team/members'); }
  async createTeamMember(data) { return this.request('/team/members', { method: 'POST', body: JSON.stringify(data) }); }
  async updateMemberRole(id, role) { return this.request(`/team/members/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }); }
  async removeMember(id) { return this.request(`/team/members/${id}`, { method: 'DELETE' }); }

  // Task Assignments
  async getAssignments(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/team/assignments${qs ? '?' + qs : ''}`);
  }
  async createAssignment(data) { return this.request('/team/assignments', { method: 'POST', body: JSON.stringify(data) }); }
  async updateAssignmentStatus(id, status) { return this.request(`/team/assignments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); }
  async deleteAssignment(id) { return this.request(`/team/assignments/${id}`, { method: 'DELETE' }); }

  // Notifications
  async getNotifications() { return this.request('/team/notifications'); }
  async markNotificationsRead() { return this.request('/team/notifications/read-all', { method: 'PATCH' }); }

  // Exports
  async exportMarkdown(type, id) {
    return this.request('/exports/markdown', { method: 'POST', body: JSON.stringify({ type, id }), responseType: 'text' });
  }

  async exportPdf(type, id) {
    return this.request('/exports/pdf', { method: 'POST', body: JSON.stringify({ type, id }), responseType: 'blob' });
  }

  async exportDocx(type, id) {
    return this.request('/exports/docx', { method: 'POST', body: JSON.stringify({ type, id }), responseType: 'blob' });
  }
}

export const api = new ApiService();
export default api;
