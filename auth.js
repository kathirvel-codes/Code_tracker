// ==================== AUTH ====================

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  const err   = document.getElementById('loginError');

  if (email === DEMO_USER.email && pass === DEMO_USER.password) {
    currentUser = { ...DEMO_USER };
    err.style.display = 'none';
    loadUserData();
    launchApp();
  } else {
    err.style.display = 'block';
  }
}

function doSignup() {
  const name  = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass  = document.getElementById('signupPass').value;

  if (!name || !email || pass.length < 6) {
    showToast('Please fill all fields correctly', 'error');
    return;
  }

  currentUser = {
    name,
    email,
    handle: name.split(' ')[0].toLowerCase(),
    password: pass
  };

  // Brand new account — starts completely empty
  USER_DATA[email] = { problems: [], nextId: 1 };
  loadUserData();
  launchApp();
}

function doLogout() {
  saveUserData();
  currentUser = null;
  document.getElementById('appScreen').style.display  = 'none';
  document.getElementById('authScreen').style.display = 'flex';
  showLogin();
}

function showSignup() {
  document.getElementById('loginForm').style.display  = 'none';
  document.getElementById('signupForm').style.display = 'block';
}

function showLogin() {
  document.getElementById('signupForm').style.display = 'none';
  document.getElementById('loginForm').style.display  = 'block';
}

function launchApp() {
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('appScreen').style.display  = 'flex';

  const initials = currentUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  document.getElementById('sidebarAvatar').textContent  = initials;
  document.getElementById('sidebarName').textContent    = currentUser.name;
  document.getElementById('sidebarHandle').textContent  = '@' + currentUser.handle;
  document.getElementById('profileAvatar').textContent  = initials;
  document.getElementById('profileName').textContent    = currentUser.name;
  document.getElementById('profileHandle').textContent  = '@' + currentUser.handle + ' · Member since Jan 2024';

  nav('dashboard');
}
