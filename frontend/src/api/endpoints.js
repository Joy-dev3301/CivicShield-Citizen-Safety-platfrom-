import client from './client';

export const authApi = {

  googleLoginUrl: () => `${import.meta.env.VITE_API_URL || '/api'}/auth/google`,
  login: (email, password) => client.post('/auth/login', { email, password }),
  me: () => client.get('/auth/me'),
  completeProfile: (phone) => client.patch('/auth/complete-profile', { phone }),
  createStaff: (name, email) => client.post('/auth/staff', { name, email })
};

export const locationApi = {
  divisions: () => client.get('/locations/divisions'),
  districts: (divisionId) => client.get('/locations/districts', { params: { division_id: divisionId } }),
  upazilas: (districtId) => client.get('/locations/upazilas', { params: { district_id: districtId } }),
  unions: (upazilaId) => client.get('/locations/unions', { params: { upazila_id: upazilaId } })
};

export const reportApi = {

  listPublic: (params) => client.get('/reports', { params }),
  mine: () => client.get('/reports/mine'),
  assigned: () => client.get('/reports/assigned'),
  getOne: (id) => client.get(`/reports/${id}`),
  create: (formData) => client.post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  vote: (id) => client.post(`/reports/${id}/vote`),
  updateStatus: (id, status) => client.patch(`/reports/${id}/status`, { status }),
  assign: (id, staffId) => client.patch(`/reports/${id}/assign`, { staffId }),
  feedback: (id, rating, comment) => client.post(`/reports/${id}/feedback`, { rating, comment }),
  listAdminMap: (params) => client.get('/reports/admin-map', { params }),

};

export const directoryApi = {
  list: (districtId) => client.get('/directory', { params: { district_id: districtId } }),
  create: (data) => client.post('/directory', data),
  update: (id, data) => client.put(`/directory/${id}`, data),
  remove: (id) => client.delete(`/directory/${id}`)
};

export const emergencyApi = {
  createAsCitizen: (data) => client.post('/emergency-requests', data),
  createAsGuest: (data) => client.post('/emergency-requests/sos', data),
  track: (code, phone) => client.get('/emergency-requests/track', { params: { code, phone } }),
  mine: () => client.get('/emergency-requests/mine'),
  assigned: () => client.get('/emergency-requests/assigned'),
  listAll: (status) => client.get('/emergency-requests', { params: { status } }),
  assign: (id, staffId) => client.patch(`/emergency-requests/${id}/assign`, { staffId }),
  updateStatus: (id, status) => client.patch(`/emergency-requests/${id}/status`, { status }),
  feedback: (id, rating, comment) => client.post(`/emergency-requests/${id}/feedback`, { rating, comment })
};

export const notificationApi = {
  list: () => client.get('/notifications'),
  markRead: (id) => client.patch(`/notifications/${id}/read`),
  markAllRead: () => client.patch('/notifications/read-all')
};

export const analyticsApi = {
  overview: () => client.get('/analytics/overview'),
  byDistrict: () => client.get('/analytics/by-district'),
  byCategory: () => client.get('/analytics/by-category'),
  staffPerformance: () => client.get('/analytics/staff-performance'),
  bloodOverview: () => client.get('/analytics/blood-overview')
};

export const bloodApi = {
  listPublic: (params) => client.get('/blood-requests', { params }),
  getOne: (id) => client.get(`/blood-requests/${id}`),
  mine: () => client.get('/blood-requests/mine'),
  create: (data) => client.post('/blood-requests', data),
  cancel: (id) => client.patch(`/blood-requests/${id}/cancel`),
  expressInterest: (id) => client.post(`/blood-requests/${id}/interest`),
  listDonors: (id) => client.get(`/blood-requests/${id}/donors`),
  selectDonor: (id, interestId) => client.patch(`/blood-requests/${id}/select/${interestId}`),
  myDonorActivity: () => client.get('/blood-donations/mine'),
  confirmDonation: (donationId) => client.post(`/blood-donations/${donationId}/confirm`),
  disputeDonation: (donationId, reason) => client.post(`/blood-donations/${donationId}/dispute`, { reason }),
  listDisputed: () => client.get('/blood-donations/disputed'),
  resolveDispute: (donationId, approve, note) => client.patch(`/blood-donations/${donationId}/resolve`, { approve, note }),
  updateDonorProfile: (bloodGroup, isAvailableDonor) => client.patch('/auth/donor-profile', { bloodGroup, isAvailableDonor })
};

export const rewardApi = {
  history: () => client.get('/rewards/history'),
  redeem: (pointsRequested, note) => client.post('/rewards/redeem', { pointsRequested, note }),
  listRedemptions: () => client.get('/rewards/redemptions'),
  resolveRedemption: (id, approve, note) => client.patch(`/rewards/redemptions/${id}/resolve`, { approve, note })
};

export const userApi = {
  list: () => client.get('/users'),
  setStatus: (id, status) => client.patch(`/users/${id}/status`, { status })
};
