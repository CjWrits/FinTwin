const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('fintwin_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('fintwin_token', token);
  } else {
    localStorage.removeItem('fintwin_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: () => request('/auth/demo-login', { method: 'POST' }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Profile & Commitments
  getProfile: (month) =>
    request(`/profile${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  updateProfile: (payload) =>
    request('/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  resetDemoData: () => request('/profile/demo-reset', { method: 'POST' }),
  createCommitment: (payload) =>
    request('/commitments', { method: 'POST', body: JSON.stringify(payload) }),
  updateCommitment: (id, payload) =>
    request(`/commitments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCommitment: (id) =>
    request(`/commitments/${id}`, { method: 'DELETE' }),

  // Transactions
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const queryStr = qs.toString();
    return request(`/transactions${queryStr ? `?${queryStr}` : ''}`);
  },
  createTransaction: (payload) =>
    request('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) =>
    request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTransaction: (id) =>
    request(`/transactions/${id}`, { method: 'DELETE' }),

  // Budgets
  getBudgets: (month) =>
    request(`/budgets${month ? `?month=${encodeURIComponent(month)}` : ''}`),
  saveBudget: (payload) =>
    request('/budgets', { method: 'POST', body: JSON.stringify(payload) }),
  updateBudget: (id, payload) =>
    request(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBudget: (id) =>
    request(`/budgets/${id}`, { method: 'DELETE' }),

  // Savings Goals
  getSavings: () => request('/savings'),
  createSavingsGoal: (payload) =>
    request('/savings', { method: 'POST', body: JSON.stringify(payload) }),
  updateSavingsGoal: (id, payload) =>
    request(`/savings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  contributeSavingsGoal: (id, payload) =>
    request(`/savings/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteSavingsGoal: (id) =>
    request(`/savings/${id}`, { method: 'DELETE' }),

  // Purchase Evaluation Engine
  evaluatePurchase: (payload) =>
    request('/purchase/evaluate', { method: 'POST', body: JSON.stringify(payload) }),
  confirmPurchase: (payload) =>
    request('/purchase/confirm', { method: 'POST', body: JSON.stringify(payload) }),

  // Simulated Financial Data Source
  simulateTransaction: (payload) =>
    request('/simulate/transaction', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
