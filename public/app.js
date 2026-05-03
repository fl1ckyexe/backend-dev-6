let accessToken = localStorage.getItem('mq_accessToken') || '';
let refreshToken = localStorage.getItem('mq_refreshToken') || '';
let currentUser = JSON.parse(localStorage.getItem('mq_user') || 'null');

const output = document.getElementById('output');

function show(payload) {
  output.textContent = JSON.stringify(payload, null, 2);
  updateStatus();
}

function updateStatus() {
  document.getElementById('accessStatus').textContent = accessToken ? 'є' : 'немає';
  document.getElementById('refreshStatus').textContent = refreshToken ? 'є' : 'немає';
  document.getElementById('currentUser').textContent = currentUser
    ? `${currentUser.fullName || currentUser.email} (${currentUser.role})`
    : 'не авторизовано';
}

async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, options);
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : await response.text();
    show({ status: response.status, ok: response.ok, data });
    return { response, data };
  } catch (error) {
    show({ status: 'network error', message: error.message });
    return { response: null, data: null };
  }
}

function authHeaders() {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

function saveAuth(data) {
  if (data.accessToken) {
    accessToken = data.accessToken;
    localStorage.setItem('mq_accessToken', accessToken);
  }
  if (data.refreshToken) {
    refreshToken = data.refreshToken;
    localStorage.setItem('mq_refreshToken', refreshToken);
  }
  if (data.user) {
    currentUser = data.user;
    localStorage.setItem('mq_user', JSON.stringify(currentUser));
  }
  updateStatus();
}

function clearTokens() {
  accessToken = '';
  refreshToken = '';
  currentUser = null;
  localStorage.removeItem('mq_accessToken');
  localStorage.removeItem('mq_refreshToken');
  localStorage.removeItem('mq_user');
  show({ message: 'Локальні токени очищено' });
}

function makeRandomEmail() {
  const email = `kyrylo${Date.now()}@example.com`;
  document.getElementById('regEmail').value = email;
  document.getElementById('loginEmail').value = email;
  document.getElementById('forgotEmail').value = email;
  show({ message: 'Згенеровано новий email', email });
}

async function checkApi() {
  await apiRequest('/api');
}

async function registerUser() {
  const body = {
    fullName: document.getElementById('regName').value,
    email: document.getElementById('regEmail').value,
    password: document.getElementById('regPassword').value,
    confirmPassword: document.getElementById('regConfirm').value,
    role: document.getElementById('regRole').value
  };

  const { data } = await apiRequest('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (data && data.verificationToken) {
    document.getElementById('verificationToken').value = data.verificationToken;
    document.getElementById('loginEmail').value = body.email;
    document.getElementById('forgotEmail').value = body.email;
  }
}

async function verifyEmail() {
  await apiRequest('/api/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: document.getElementById('verificationToken').value })
  });
}

async function loginUser() {
  const body = {
    email: document.getElementById('loginEmail').value,
    password: document.getElementById('loginPassword').value
  };

  const { data } = await apiRequest('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (data) saveAuth(data);
}

function loginAsAdmin() {
  document.getElementById('loginEmail').value = 'admin@mediqueue.local';
  document.getElementById('loginPassword').value = 'Admin12345';
  loginUser();
}

async function getProfile() {
  const { data } = await apiRequest('/api/profile', {
    headers: authHeaders()
  });

  if (data && data.user) {
    currentUser = data.user;
    localStorage.setItem('mq_user', JSON.stringify(currentUser));
    updateStatus();
  }
}

async function updateProfile() {
  const body = {
    fullName: document.getElementById('newFullName').value
  };
  const newEmail = document.getElementById('newEmail').value.trim();
  if (newEmail) body.email = newEmail;

  const { data } = await apiRequest('/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body)
  });

  if (data && data.user) saveAuth({ user: data.user });
}

async function changePassword() {
  await apiRequest('/api/profile/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({
      oldPassword: document.getElementById('oldPassword').value,
      newPassword: document.getElementById('newPassword').value,
      confirmPassword: document.getElementById('confirmNewPassword').value
    })
  });
}

async function forgotPassword() {
  const { data } = await apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: document.getElementById('forgotEmail').value })
  });

  if (data && data.resetToken) {
    document.getElementById('resetToken').value = data.resetToken;
  }
}

async function resetPassword() {
  await apiRequest('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: document.getElementById('resetToken').value,
      newPassword: document.getElementById('newPassword').value,
      confirmPassword: document.getElementById('confirmNewPassword').value
    })
  });
}

async function refreshAccessToken() {
  const { data } = await apiRequest('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });

  if (data) saveAuth(data);
}

async function logoutUser() {
  await apiRequest('/api/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });
  clearTokens();
}

async function getAdminUsers() {
  await apiRequest('/api/admin/users', {
    headers: authHeaders()
  });
}

async function deleteProfile() {
  const confirmed = confirm('Видалити поточний обліковий запис?');
  if (!confirmed) return;

  await apiRequest('/api/profile', {
    method: 'DELETE',
    headers: authHeaders()
  });
  clearTokens();
}

async function copyOutput() {
  await navigator.clipboard.writeText(output.textContent);
  alert('JSON скопійовано');
}

updateStatus();
