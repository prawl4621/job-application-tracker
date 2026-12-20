const API_BASE = import.meta.env.DEV ? 'http://localhost:5000/api' : '/api';

export async function registerUser(email, password) {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function loginUser(email, password) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function getApplications(token) {
  const res = await fetch(`${API_BASE}/applications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function createApplication(token, data) {
  const res = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
}