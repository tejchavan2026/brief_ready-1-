/**
 * Client-side API helpers communicating with the Express backend (/api).
 * Session authentication uses secure HttpOnly cookies managed by the Express server.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function evaluatePasswordStrength(password) {
  const value = String(password || '');
  const checks = {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSymbol: /[^A-Za-z0-9]/.test(value),
  };

  const score =
    Number(checks.minLength) +
    Number(checks.hasUpper && checks.hasLower) +
    Number(checks.hasNumber) +
    Number(checks.hasSymbol);

  const labels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return {
    checks,
    score,
    label: labels[score] || 'Too Weak',
    isValid: checks.minLength && checks.hasLower && checks.hasUpper && checks.hasNumber,
  };
}

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.code = data.code || (res.status === 401 ? 'UNAUTHORIZED' : 'API_ERROR');
    error.status = res.status;
    throw error;
  }
  return data;
}

export async function checkApiHealth() {
  try {
    const res = await fetch('/api/health', { credentials: 'include' });
    if (!res.ok) {
      return { ok: false, apiKeyConfigured: false, unreachable: true, database: 'offline' };
    }
    return await res.json();
  } catch {
    return { ok: false, apiKeyConfigured: false, unreachable: true, database: 'offline' };
  }
}

// ============================================================================
// Authentication & Profile APIs
// ============================================================================

export async function getCurrentUser() {
  const data = await apiRequest('/api/auth/me');
  return data.user || null;
}

export async function signUpUser({ fullName, email, password }) {
  const data = await apiRequest('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
  return data.user;
}

export async function loginUser({ email, password }) {
  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return data.user;
}

export async function logoutUser() {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}

export async function updateUserProfile({ fullName, roleTitle, companyName }) {
  const data = await apiRequest('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify({ fullName, roleTitle, companyName }),
  });
  return data.user;
}

export async function changeUserPassword({ currentPassword, newPassword }) {
  await apiRequest('/api/auth/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ============================================================================
// Project Briefs APIs
// ============================================================================

export async function fetchUserBriefs({ search = '', status = 'all' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'all') params.set('status', status);
  const query = params.toString();
  const data = await apiRequest(`/api/briefs${query ? `?${query}` : ''}`);
  return data.briefs || [];
}

export async function createUserBrief(analysis) {
  return apiRequest('/api/briefs', {
    method: 'POST',
    body: JSON.stringify({ analysis }),
  });
}

export async function updateUserBrief(briefId, analysis) {
  const data = await apiRequest(`/api/briefs/${briefId}`, {
    method: 'PUT',
    body: JSON.stringify({ analysis }),
  });
  return data.brief;
}

export async function deleteUserBrief(briefId) {
  await apiRequest(`/api/briefs/${briefId}`, { method: 'DELETE' });
}

// ============================================================================
// Gemini AI Analysis APIs
// ============================================================================

export async function analyzeProjectRequest(clientRequest) {
  const data = await apiRequest('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({ clientRequest }),
  });
  if (!data.analysis) {
    throw new Error('Server returned an unexpected empty analysis response.');
  }
  return data.analysis;
}

export async function updateProjectAnalysis({
  originalRequest,
  newInformation,
  resolvedItems,
  existingChecklist,
}) {
  const data = await apiRequest('/api/update-analysis', {
    method: 'POST',
    body: JSON.stringify({
      originalRequest,
      newInformation,
      resolvedItems,
      existingChecklist,
    }),
  });
  if (!data.analysis) {
    throw new Error('Server returned an unexpected empty updated analysis.');
  }
  return data.analysis;
}
