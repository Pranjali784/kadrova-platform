const BASE_URL = '/api/v1';

async function request(path, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function loginUser(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export function fetchJobs(location = '', token = null) {
  const query = location.trim() ? `?location=${encodeURIComponent(location.trim())}` : '';
  return request(`/jobs${query}`, { method: 'GET' }, token);
}

export function createJobPosting(payload, token) {
  return request('/jobs', {
    method: 'POST',
    body: JSON.stringify(payload)
  }, token);
}

export function applyForJob(jobId, payload, token = null) {
  return request(`/jobs/${jobId}/apply`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }, token);
}

export function submitEmployeeReferral(payload, token) {
  return request('/referrals', {
    method: 'POST',
    body: JSON.stringify(payload)
  }, token);
}

export function fetchMyReferrals(token) {
  return request('/referrals/my', { method: 'GET' }, token);
}

export function askPolicyQuestion(question, token) {
  return request('/policies/ask', {
    method: 'POST',
    body: JSON.stringify({ question })
  }, token);
}

export function ingestPolicyDocument(payload, token) {
  return request('/policies/ingest', {
    method: 'POST',
    body: JSON.stringify(payload)
  }, token);
}

export function evaluateApplicationAts(applicationId, token) {
  return request(`/ats/evaluate/${applicationId}`, { method: 'POST' }, token);
}

export function fetchAtsReport({ jobId = '', referralStatus = '', rankByVector = false }, token) {
  const params = new URLSearchParams();
  if (jobId) params.set('jobId', jobId);
  if (referralStatus) params.set('referralStatus', referralStatus);
  if (rankByVector) params.set('rankByVector', 'true');
  const qs = params.toString() ? `?${params.toString()}` : '';
  return request(`/ats/report${qs}`, { method: 'GET' }, token);
}
