import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post('/api/auth/refresh', { refreshToken });
          const { accessToken, refreshToken: newRefreshToken } = response.data;

          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNo?: string;
    role?: string;
  }) => api.post('/auth/register', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  me: () => api.get('/auth/me'),
  heartbeat: () => api.get('/auth/heartbeat'),
};

// Users API
export const usersApi = {
  get: (id: number) => api.get(`/users/${id}`),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  updateTrade: (id: number, data: any) => api.put(`/users/${id}/trade`, data),
  updateOwner: (id: number, data: any) => api.put(`/users/${id}/owner`, data),
  changePassword: (id: number, currentPassword: string, newPassword: string) =>
    api.put(`/users/${id}/password`, { currentPassword, newPassword }),
  getAddresses: (id: number) => api.get(`/users/${id}/addresses`),
  addAddress: (id: number, data: any) => api.post(`/users/${id}/addresses`, data),
  deleteAddress: (id: number, addressId: number) =>
    api.delete(`/users/${id}/addresses/${addressId}`),
  updateNotificationSettings: (id: number, settings: any) =>
    api.put(`/users/${id}/settings/notifications`, { notificationSettings: settings }),
};

// Contracts API
export const contractsApi = {
  list: (params?: { page?: number; limit?: number; status?: string; archived?: boolean }) =>
    api.get('/contracts', { params }),
  get: (id: string) => api.get(`/contracts/${id}`),
  create: (data: { jobNickName?: string; contractType?: string }) =>
    api.post('/contracts', data),
  updateName: (id: number, jobNickName: string) =>
    api.put(`/contracts/${id}/name`, { jobNickName }),
  setOwner: (id: number, data: any) => api.put(`/contracts/${id}/owner`, data),
  updateDetails: (id: number, data: any) => api.post(`/contracts/${id}/details`, data),
  updatePayments: (id: number, data: any) => api.post(`/contracts/${id}/payments`, data),
  updatePeriod: (id: number, data: any) => api.post(`/contracts/${id}/period`, data),
  updateAccess: (id: number, data: any) => api.post(`/contracts/${id}/access`, data),
  updateAddresses: (id: number, data: any) => api.post(`/contracts/${id}/addresses`, data),
  updateInsurances: (id: number, data: any) => api.post(`/contracts/${id}/insurances`, data),
  updateWarranties: (id: number, data: any) => api.post(`/contracts/${id}/warranties`, data),
  updateStep: (id: number, code: string, status: string) =>
    api.post(`/contracts/${id}/steps`, { code, status }),
  submit: (id: number) => api.put(`/contracts/${id}/submit`),
  sign: (id: number, data: { signature: string; printedName: string; title?: string }) =>
    api.post(`/contracts/${id}/sign`, data),
  complete: (id: number, completionNote?: string) =>
    api.put(`/contracts/${id}/complete`, { completionNote }),
  confirmComplete: (id: number) => api.put(`/contracts/${id}/confirm-complete`),
  cancel: (id: number) => api.put(`/contracts/${id}/cancel`),
  archive: (id: number) => api.put(`/contracts/${id}/archive`),
  delete: (id: number) => api.delete(`/contracts/${id}`),
  sendTermination: (id: number, description: string) =>
    api.post(`/contracts/${id}/termination`, { description }),
  confirmTermination: (id: number, tid: number) =>
    api.put(`/contracts/${id}/termination/${tid}/confirm`),
  cancelTermination: (id: number, tid: number) =>
    api.put(`/contracts/${id}/termination/${tid}/cancel`),
  getChangeRequests: (id: number) => api.get(`/contracts/${id}/change-requests`),
  createChangeRequest: (id: number, data: any) =>
    api.post(`/contracts/${id}/change-requests`, data),
  updateChangeRequest: (crId: number, data: any) =>
    api.put(`/contracts/change-requests/${crId}`, data),
};

// Classifieds API
export const classifiedsApi = {
  list: (params?: any) => api.get('/classifieds', { params }),
  my: () => api.get('/classifieds/my'),
  quoted: () => api.get('/classifieds/quoted'),
  interested: () => api.get('/classifieds/interested'),
  get: (id: string) => api.get(`/classifieds/${id}`),
  create: (data: any) => api.post('/classifieds', data),
  update: (id: number, data: any) => api.put(`/classifieds/${id}`, data),
  delete: (id: number) => api.delete(`/classifieds/${id}`),
  registerInterest: (id: number) => api.post(`/classifieds/${id}/interest`),
  submitQuote: (id: number, quote: any) => api.post(`/classifieds/${id}/quote`, { quote }),
  acceptQuote: (quoteId: number) => api.put(`/classifieds/quotes/${quoteId}/accept`),
  rejectQuote: (quoteId: number) => api.put(`/classifieds/quotes/${quoteId}/reject`),
};

// Connections API
export const connectionsApi = {
  list: () => api.get('/connections'),
  create: (data: { recipientId?: number; recipientEmail?: string }) =>
    api.post('/connections', data),
  accept: (id: number) => api.put(`/connections/${id}/accept`),
  reject: (id: number) => api.put(`/connections/${id}/reject`),
  delete: (id: number) => api.delete(`/connections/${id}`),
  invites: () => api.get('/connections/invites'),
  createInvite: (data: { email: string; jobId?: number }) =>
    api.post('/connections/invites', data),
  acceptInvite: (code: string, userId?: number) =>
    api.post('/connections/invites/accept', { code, userId }),
  deleteInvite: (id: number) => api.delete(`/connections/invites/${id}`),
  searchHomeowners: (search?: string) =>
    api.get('/connections/homeowners', { params: { search } }),
};

// Defects API
export const defectsApi = {
  listForJob: (jobUuid: string) => api.get(`/defects/job/${jobUuid}`),
  get: (id: string) => api.get(`/defects/${id}`),
  create: (data: any) => api.post('/defects', data),
  reply: (id: number, data: { note: string; images?: string[] }) =>
    api.post(`/defects/${id}/reply`, data),
  updateStatus: (id: number, status: string) =>
    api.put(`/defects/${id}/status`, { status }),
  delete: (id: number) => api.delete(`/defects/${id}`),
};

// Notifications API
export const notificationsApi = {
  list: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
    api.get('/notifications', { params }),
  unreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/mark-all-read'),
  markContractAsRead: (jobId: number) =>
    api.post(`/notifications/contracts/${jobId}/mark-all-read`),
  delete: (id: number) => api.delete(`/notifications/${id}`),
};

// Transactions API
export const transactionsApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get('/transactions', { params }),
  get: (id: string) => api.get(`/transactions/${id}`),
  subscriptions: () => api.get('/transactions/subscriptions'),
  referrals: () => api.get('/transactions/referrals'),
};

// Templates API
export const templatesApi = {
  workDescriptions: () => api.get('/templates/work-descriptions'),
  createWorkDescription: (data: { description: string; price?: number }) =>
    api.post('/templates/work-descriptions', data),
  deleteWorkDescription: (id: number) => api.delete(`/templates/work-descriptions/${id}`),
  exclusions: () => api.get('/templates/exclusions'),
  createExclusion: (exclusion: string) =>
    api.post('/templates/exclusions', { exclusion }),
  deleteExclusion: (id: number) => api.delete(`/templates/exclusions/${id}`),
  warranties: () => api.get('/templates/warranties'),
  createWarranty: (data: { description: string; conditions?: string }) =>
    api.post('/templates/warranties', data),
  deleteWarranty: (id: number) => api.delete(`/templates/warranties/${id}`),
  skills: () => api.get('/templates/skills'),
  categories: () => api.get('/templates/categories'),
};

// Uploads API
export const uploadsApi = {
  uploadProfile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/uploads/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadDocument: (contractUuid: string, file: File, label?: string, description?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (label) formData.append('label', label);
    if (description) formData.append('description', description);
    return api.post(`/uploads/document/${contractUuid}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImage: (contractUuid: string, file: File, description?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) formData.append('description', description);
    return api.post(`/uploads/image/${contractUuid}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadDefect: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/uploads/defect', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteDocument: (contractUuid: string, docId: string) =>
    api.delete(`/uploads/document/${contractUuid}/${docId}`),
  deleteImage: (contractUuid: string, imageId: number) => 
    api.delete(`/uploads/image/${contractUuid}/${imageId}`),
};

