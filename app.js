// Main App Controller and Router for EduShare
import { initializeDatabase, getCurrentUser, setCurrentUser } from './state.js';
import { initAuth } from './auth.js';
import { initLearner, renderLearnerDashboard } from './learner.js';
import { initEducator, renderEducatorDashboard } from './educator.js';
import { initModeration, renderModerationConsole } from './moderation.js';

document.addEventListener('DOMContentLoaded', () => {
  initializeDatabase();

  initAuth();
  initLearner();
  initEducator();
  initModeration();

  setupSessionListener();
  setupNavButtons();

  const currentUser = getCurrentUser();
  if (currentUser) {
    handleUserSessionActive(currentUser);
  } else {
    handleUserSessionInactive();
  }
});

function setupSessionListener() {
  window.addEventListener('edushare_session_changed', (e) => {
    const user = e.detail;
    if (user) {
      handleUserSessionActive(user);
    } else {
      handleUserSessionInactive();
    }
  });

  document.getElementById('btn-logout').addEventListener('click', () => {
    setCurrentUser(null);
  });
}

function handleUserSessionActive(user) {
  const header = document.getElementById('main-header');
  header.classList.remove('hidden');

  const userBadge = document.getElementById('nav-user-name');
  userBadge.textContent = `@${user.username} (${user.occupation})`;

  const btnLearner = document.getElementById('nav-btn-learner');
  const btnEducator = document.getElementById('nav-btn-educator');
  const btnModerator = document.getElementById('nav-btn-moderator');

  btnLearner.classList.remove('hidden');
  btnEducator.classList.remove('hidden');

  if (user.role === 'moderator') {
    btnModerator.classList.remove('hidden');
  } else {
    btnModerator.classList.add('hidden');
  }

  switchToView('view-portal-select');
}

function handleUserSessionInactive() {
  document.getElementById('main-header').classList.add('hidden');
  document.body.className = 'theme-learner';

  const views = ['view-auth', 'view-portal-select', 'view-learner', 'view-educator', 'view-course-player', 'view-exam', 'view-moderation'];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (id === 'view-auth') el.classList.remove('hidden');
    else el.classList.add('hidden');
  });
}

function setupNavButtons() {
  const btnLearner = document.getElementById('nav-btn-learner');
  const btnEducator = document.getElementById('nav-btn-educator');
  const btnModerator = document.getElementById('nav-btn-moderator');

  const selectLearningCard = document.getElementById('btn-select-learning');
  const selectCreatorCard = document.getElementById('btn-select-creator');

  btnLearner.addEventListener('click', () => {
    switchToView('view-learner');
  });

  btnEducator.addEventListener('click', () => {
    switchToView('view-educator');
  });

  btnModerator.addEventListener('click', () => {
    switchToView('view-moderation');
  });

  selectLearningCard.addEventListener('click', () => {
    switchToView('view-learner');
  });

  selectCreatorCard.addEventListener('click', () => {
    switchToView('view-educator');
  });
}

function switchToView(viewId) {
  const views = ['view-auth', 'view-portal-select', 'view-learner', 'view-educator', 'view-course-player', 'view-exam', 'view-moderation'];
  
  if (viewId === 'view-educator' || viewId === 'view-moderation') {
    document.body.className = 'theme-educator';
  } else {
    document.body.className = 'theme-learner';
  }

  views.forEach(id => {
    const el = document.getElementById(id);
    if (id === viewId) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });

  if (viewId === 'view-learner') {
    renderLearnerDashboard();
  } else if (viewId === 'view-educator') {
    renderEducatorDashboard();
  } else if (viewId === 'view-moderation') {
    renderModerationConsole();
  }
}