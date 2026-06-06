// ==================== NAVIGATION ====================

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  problems:  'Problem Tracker',
  analytics: 'Analytics',
  profile:   'Profile'
};

function nav(page) {
  // Hide all pages, deactivate all nav items
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Show selected page
  document.getElementById('page-' + page).classList.add('active');

  // Highlight matching nav item
  document.querySelectorAll('.nav-item').forEach(item => {
    const onclick = item.getAttribute('onclick') || '';
    if (onclick.includes("'" + page + "'")) item.classList.add('active');
  });

  // Update topbar title and add-button visibility
  document.getElementById('pageTitle').textContent = PAGE_TITLES[page];
  document.getElementById('addProblemBtn').style.display = page === 'problems' ? 'block' : 'none';

  // Render the selected page
  if (page === 'dashboard') renderDashboard();
  if (page === 'problems')  renderProblems();
  if (page === 'analytics') renderAnalytics();
  if (page === 'profile')   renderProfile();
}

// ==================== TOAST NOTIFICATION ====================

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast toast-' + type + ' show';
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ==================== INIT ====================

// Allow pressing Enter on the login form
document.getElementById('loginEmail').addEventListener('keydown', e => {
  if (e.key === 'Enter') doLogin();
});
document.getElementById('loginPassword').addEventListener('keydown', e => {
  if (e.key === 'Enter') doLogin();
});

// Close modal when clicking the overlay backdrop
document.getElementById('addModal').addEventListener('click', e => {
  if (e.target === document.getElementById('addModal')) closeModal();
});
