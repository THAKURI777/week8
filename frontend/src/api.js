const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const TOKEN_KEY = 'daymark_token';
const USER_KEY = 'daymark_user';

export const session = {
  getToken: () => sessionStorage.getItem(TOKEN_KEY),
  getUser: () => {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  },
  save(token, user) {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};

async function request(path = '', options = {}) {
  const token = session.getToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(apiBase + path, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the task server. Check that it is running and try again.');
  }

  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);

  if (response.status === 401 && !options.skipAuthReset) {
    session.clear();
    window.dispatchEvent(new Event('daymark:unauthorized'));
  }

  if (!response.ok) {
    const details = Array.isArray(body?.details) ? body.details.join(' ') : '';
    throw new Error(details || body?.error || `Request failed (${response.status}).`);
  }
  return body;
}

export const authApi = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload), skipAuthReset: true }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload), skipAuthReset: true }),
};

export const tasksApi = {
  list: () => request('/tasks'),
  create: (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request('/tasks/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(task) }),
  remove: (id) => request('/tasks/' + encodeURIComponent(id), { method: 'DELETE' }),
};
