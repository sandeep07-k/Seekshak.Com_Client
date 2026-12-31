const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const TOKEN_KEY = 'seekshak_token';

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

export const apiRequest = async (path, { method = 'GET', body, headers = {}, isFormData = false } = {}) => {
  const token = getStoredToken();
  const finalHeaders = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    credentials: 'include',
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const err = new Error(
      (typeof data === 'object' && data?.message) || `Request failed (${response.status})`
    );
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
};

export const buildQuery = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      qs.set(k, String(v).trim());
    }
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
};

export const api = {
  // Health & Payments config
  health: () => apiRequest('/api/health'),
  paymentConfig: () => apiRequest('/api/payments/config'),

  // Auth
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  loginEmail: (payload) => apiRequest('/api/auth/login-email', { method: 'POST', body: payload }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/api/auth/me'),
  forgotPassword: (email) => apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (payload) => apiRequest('/api/auth/reset-password', { method: 'POST', body: payload }),
  changePassword: (payload) => apiRequest('/api/auth/change-password', { method: 'POST', body: payload }),

  // Email OTP
  sendEmailOtp: (email) => apiRequest('/api/email/send-email-otp', { method: 'POST', body: { email } }),
  verifyEmailOtp: (payload) => apiRequest('/api/email/verify-email-otp', { method: 'POST', body: payload }),

  // User & Tutor directory
  getProfile: () => apiRequest('/api/user/profile'),
  updateProfile: (payload) => apiRequest('/api/user/update', { method: 'PUT', body: payload }),
  deleteMyAccount: () => apiRequest('/api/user/me', { method: 'DELETE' }),
  uploadProfileImage: (formData) =>
    apiRequest('/api/image/upload-profile', { method: 'POST', body: formData, isFormData: true }),
  removeProfileImage: () => apiRequest('/api/image/remove-profile', { method: 'DELETE' }),
  listTutors: (params) => apiRequest(`/api/user/tutors${buildQuery(params)}`),
  getTutor: (userId) => apiRequest(`/api/user/tutors/${userId}`),
  getTutorReviews: (userId, params) => apiRequest(`/api/user/tutors/${userId}/reviews${buildQuery(params)}`),
  saveTutorReview: (userId, payload) =>
    apiRequest(`/api/user/tutors/${userId}/reviews`, { method: 'POST', body: payload }),

  // Location (Mappls proxy on backend + save/nearby)
  locationStatus: () => apiRequest('/api/location/status'),
  locationSearch: (params) => apiRequest(`/api/location/search${buildQuery(params)}`),
  reverseGeocode: (lat, lon) => apiRequest(`/api/location/reverse-geocode${buildQuery({ lat, lon })}`),
  resolveEloc: (eloc) => apiRequest(`/api/location/eloc${buildQuery({ eloc })}`),
  updateLocation: (payload) => apiRequest('/api/location/update', { method: 'POST', body: payload }),
  nearbyTutors: (params) => apiRequest(`/api/location/nearby${buildQuery(params)}`),

  // Tuition posts
  listPosts: (params) => apiRequest(`/api/posts${buildQuery(params)}`),
  nearbyPosts: (params) => apiRequest(`/api/tuitions/nearby-posts${buildQuery(params)}`),
  myPosts: (params) => apiRequest(`/api/posts/my-posts${buildQuery(params)}`),
  getPost: (idOrCode) => apiRequest(`/api/posts/${idOrCode}`),
  createPost: (payload) => apiRequest('/api/posts', { method: 'POST', body: payload }),
  updatePost: (postId, payload) => apiRequest(`/api/posts/${postId}`, { method: 'PUT', body: payload }),
  updatePostStatus: (postId, status) =>
    apiRequest(`/api/posts/${postId}/status`, { method: 'PATCH', body: { status } }),
  deletePost: (postId) => apiRequest(`/api/posts/${postId}`, { method: 'DELETE' }),

  // Bookmarks
  savedPosts: (params) => apiRequest(`/api/saved${buildQuery(params)}`),
  savePost: (postId) => apiRequest(`/api/saved/${postId}`, { method: 'POST' }),
  unsavePost: (postId) => apiRequest(`/api/saved/${postId}`, { method: 'DELETE' }),

  // Applications, Pay-Per-Unlock, Demo & Disputes
  applyPost: (postId, payload) =>
    apiRequest(`/api/applications/posts/${postId}/apply`, { method: 'POST', body: payload }),
  myApplications: (params) => apiRequest(`/api/applications/my-applications${buildQuery(params)}`),
  postApplications: (postId, params) =>
    apiRequest(`/api/applications/posts/${postId}${buildQuery(params)}`),
  getApplication: (id) => apiRequest(`/api/applications/${id}`),
  updateApplicationStatus: (id, payload) =>
    apiRequest(`/api/applications/${id}/status`, { method: 'PATCH', body: payload }),
  withdrawApplication: (id) => apiRequest(`/api/applications/${id}`, { method: 'DELETE' }),
  createUnlockOrder: (id) => apiRequest(`/api/applications/${id}/unlock/order`, { method: 'POST' }),
  verifyUnlockPayment: (id, payload) =>
    apiRequest(`/api/applications/${id}/unlock/verify`, { method: 'POST', body: payload }),
  proposeDemo: (id, payload) =>
    apiRequest(`/api/applications/${id}/demo/propose`, { method: 'POST', body: payload }),
  confirmDemo: (id) => apiRequest(`/api/applications/${id}/demo/confirm`, { method: 'POST' }),
  completeDemo: (id) => apiRequest(`/api/applications/${id}/demo/complete`, { method: 'POST' }),
  cancelDemo: (id, payload) =>
    apiRequest(`/api/applications/${id}/demo/cancel`, { method: 'POST', body: payload }),
  reportMatch: (id, payload) =>
    apiRequest(`/api/applications/${id}/report`, { method: 'POST', body: payload }),
  myPayments: (params) => apiRequest(`/api/payments/my-payments${buildQuery(params)}`),

  // Notifications
  notifications: (params) => apiRequest(`/api/notifications${buildQuery(params)}`),
  unreadCount: () => apiRequest('/api/notifications/unread-count'),
  markRead: (id) => apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest('/api/notifications/read-all', { method: 'PATCH' }),
  deleteNotification: (id) => apiRequest(`/api/notifications/${id}`, { method: 'DELETE' }),

  // Tutor KYC
  submitKyc: (formData) =>
    apiRequest('/api/kyc/submit', { method: 'POST', body: formData, isFormData: true }),
  myKyc: () => apiRequest('/api/kyc/me'),

  // Admin APIs (x-admin-key)
  adminOverview: (adminKey) =>
    apiRequest('/api/admin/overview', { headers: { 'x-admin-key': adminKey } }),
  adminUsers: (adminKey, params) =>
    apiRequest(`/api/admin/users${buildQuery(params)}`, { headers: { 'x-admin-key': adminKey } }),
  adminUpdateUserStatus: (adminKey, userId, isActive) =>
    apiRequest(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: { isActive },
    }),
  adminPosts: (adminKey, params) =>
    apiRequest(`/api/admin/posts${buildQuery(params)}`, { headers: { 'x-admin-key': adminKey } }),
  adminUpdatePostStatus: (adminKey, postId, status) =>
    apiRequest(`/api/admin/posts/${postId}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: { status },
    }),
  adminPayments: (adminKey, params) =>
    apiRequest(`/api/admin/payments${buildQuery(params)}`, { headers: { 'x-admin-key': adminKey } }),
  adminDisputes: (adminKey, params) =>
    apiRequest(`/api/admin/disputes${buildQuery(params)}`, { headers: { 'x-admin-key': adminKey } }),
  adminResolveDispute: (adminKey, appId, payload) =>
    apiRequest(`/api/applications/${appId}/dispute/resolve`, {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: payload,
    }),
  adminKycList: (adminKey, params) =>
    apiRequest(`/api/kyc/admin/list${buildQuery(params)}`, { headers: { 'x-admin-key': adminKey } }),
  adminReviewKyc: (adminKey, tutorUserId, payload) =>
    apiRequest(`/api/kyc/admin/${tutorUserId}/review`, {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: payload,
    }),
};
