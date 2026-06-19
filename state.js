// LocalStorage State Engine for EduShare
import { defaultUsers, defaultCourses, defaultComments } from './mockData.js';

const STORAGE_KEYS = {
  USERS: 'edushare_users',
  COURSES: 'edushare_courses',
  COMMENTS: 'edushare_comments',
  SESSION: 'edushare_session',
  CERTIFICATES: 'edushare_certificates',
  PROGRESS: 'edushare_progress'
};

// Memory-based repository for files uploaded during the active browser session
export const uploadedFiles = {};

// Initialize State
export function initializeDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(defaultCourses));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(defaultComments));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CERTIFICATES)) {
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROGRESS)) {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify({}));
  }
}

export function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
}

export function getCourses() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES)) || [];
}

export function getComments() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS)) || [];
}

export function getCertificates() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CERTIFICATES)) || [];
}

export function getProgress() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS)) || {};
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION)) || null;
}

export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
  window.dispatchEvent(new CustomEvent('edushare_session_changed', { detail: user }));
}

export function registerUser(user) {
  const users = getUsers();
  if (users.some(u => u.username.toLowerCase() === user.username.toLowerCase())) {
    throw new Error("Username already taken.");
  }
  users.push(user);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return user;
}

export function addCourse(course) {
  const courses = getCourses();
  courses.push(course);
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  window.dispatchEvent(new CustomEvent('edushare_courses_changed'));
}

export function updateCourse(updatedCourse) {
  let courses = getCourses();
  courses = courses.map(c => c.id === updatedCourse.id ? updatedCourse : c);
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  window.dispatchEvent(new CustomEvent('edushare_courses_changed'));
}

export function deleteCourse(courseId) {
  let courses = getCourses();
  courses = courses.filter(c => c.id !== courseId);
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  window.dispatchEvent(new CustomEvent('edushare_courses_changed'));
}

export function addComment(comment) {
  const comments = getComments();
  comments.push(comment);
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  window.dispatchEvent(new CustomEvent('edushare_comments_changed'));
}

export function updateComment(updatedComment) {
  let comments = getComments();
  comments = comments.map(c => c.id === updatedComment.id ? updatedComment : c);
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  window.dispatchEvent(new CustomEvent('edushare_comments_changed'));
}

export function markChapterComplete(username, courseId, chapterId, completed = true) {
  const progress = getProgress();
  if (!progress[username]) progress[username] = {};
  if (!progress[username][courseId]) progress[username][courseId] = [];
  
  const completedChapters = progress[username][courseId];
  if (completed) {
    if (!completedChapters.includes(chapterId)) {
      completedChapters.push(chapterId);
    }
  } else {
    progress[username][courseId] = completedChapters.filter(id => id !== chapterId);
  }
  
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  window.dispatchEvent(new CustomEvent('edushare_progress_changed', { detail: { username, courseId } }));
}

export function getCourseProgressPercent(username, courseId) {
  const courses = getCourses();
  const course = courses.find(c => c.id === courseId);
  if (!course || !course.chapters || course.chapters.length === 0) return 0;
  
  const progress = getProgress();
  const userProgress = progress[username]?.[courseId] || [];
  
  const approvedChapters = course.chapters.filter(ch => ch.moderationState === 'published' || !ch.moderationState);
  if (approvedChapters.length === 0) return 0;
  
  const completedCount = approvedChapters.filter(ch => userProgress.includes(ch.id)).length;
  return Math.min(Math.round((completedCount / approvedChapters.length) * 100), 100);
}

export function updateContinueWatching(username, courseId, chapterId) {
  const history = JSON.parse(localStorage.getItem('edushare_continue_watching')) || {};
  if (!history[username]) history[username] = [];
  
  let userHistory = history[username].filter(item => item.courseId !== courseId);
  userHistory.unshift({ courseId, chapterId, timestamp: Date.now() });
  
  history[username] = userHistory.slice(0, 5);
  localStorage.setItem('edushare_continue_watching', JSON.stringify(history));
  window.dispatchEvent(new CustomEvent('edushare_history_changed', { detail: { username } }));
}

export function getContinueWatching(username) {
  const history = JSON.parse(localStorage.getItem('edushare_continue_watching')) || {};
  return history[username] || [];
}

export function addCertificate(cert) {
  const certs = getCertificates();
  certs.push(cert);
  localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
  window.dispatchEvent(new CustomEvent('edushare_certificates_changed'));
}

export function getUserCertificates(username) {
  const certs = getCertificates();
  return certs.filter(c => c.username === username);
}