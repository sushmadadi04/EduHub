// Learner Panel Manager for EduShare
import { 
  getCourses, 
  getCurrentUser, 
  getProgress, 
  markChapterComplete, 
  getCourseProgressPercent, 
  updateContinueWatching, 
  getContinueWatching, 
  getComments, 
  addComment, 
  addCertificate, 
  getUserCertificates,
  uploadedFiles
} from './state.js';
import { checkSafety } from './moderation.js';

let activeCourse = null;
let activeChapter = null;
let pptCurrentSlideIndex = 0;

export function initLearner() {
  const inputSearch = document.getElementById('learner-search');
  
  const btnBack = document.getElementById('player-btn-back');
  btnBack.addEventListener('click', () => {
    showView('view-learner');
    renderLearnerDashboard();
  });

  inputSearch.addEventListener('input', () => {
    renderCourseList();
  });

  const formComment = document.getElementById('form-comment');
  formComment.addEventListener('submit', (e) => {
    e.preventDefault();
    handleCommentSubmit();
  });

  const formExam = document.getElementById('form-exam-submission');
  formExam.addEventListener('submit', (e) => {
    e.preventDefault();
    handleExamSubmit();
  });

  const btnCancelExam = document.getElementById('btn-cancel-exam');
  btnCancelExam.addEventListener('click', () => {
    showView('view-course-player');
  });

  document.getElementById('modal-cert-close').addEventListener('click', () => {
    document.getElementById('modal-certificate').classList.add('hidden');
    cleanupConfetti();
    renderLearnerDashboard();
  });

  document.getElementById('btn-print-certificate').addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btn-share-certificate').addEventListener('click', () => {
    alert("Certificate verification link copied to clipboard! (Mock Action)");
  });

  renderLearnerDashboard();
}

export function renderLearnerDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  const welcomeTitle = document.getElementById('learner-welcome-title');
  welcomeTitle.textContent = `Greetings, ${user.firstname} ${user.lastname} 📚`;

  renderRecommendations(user);
  renderContinueWatching(user);
  renderCourseList();
}

function renderRecommendations(user) {
  const recSection = document.getElementById('section-recommendations');
  const recList = document.getElementById('learner-recommendations-list');
  recList.innerHTML = "";

  const courses = getCourses();
  
  const matched = courses.filter(course => {
    if (course.status === 'pending' || course.status === 'rejected') return false;
    return course.skills.some(skill => 
      user.skillsToLearn.some(learn => learn.toLowerCase() === skill.toLowerCase())
    );
  });

  if (matched.length > 0) {
    recSection.classList.remove('hidden');
    matched.forEach(course => {
      recList.appendChild(createCourseCard(course, user));
    });
  } else {
    recSection.classList.add('hidden');
  }
}

function renderContinueWatching(user) {
  const continueSection = document.getElementById('section-continue');
  const continueList = document.getElementById('learner-continue-list');
  continueList.innerHTML = "";

  const history = getContinueWatching(user.username);
  const courses = getCourses();

  const validItems = [];
  history.forEach(item => {
    const course = courses.find(c => c.id === item.courseId);
    if (course && course.status !== 'pending' && course.status !== 'rejected') {
      const chapter = course.chapters.find(ch => ch.id === item.chapterId);
      if (chapter && (chapter.moderationState === 'published' || !chapter.moderationState)) {
        validItems.push({ course, chapter });
      }
    }
  });

  if (validItems.length > 0) {
    continueSection.classList.remove('hidden');
    validItems.forEach(({ course, chapter }) => {
      const progress = getCourseProgressPercent(user.username, course.id);
      
      const card = document.createElement('div');
      card.className = 'continue-card';
      card.innerHTML = `
        <div class="continue-icon">▶</div>
        <div class="continue-info">
          <div class="continue-title">${course.title}</div>
          <div class="continue-chapter">Resume: ${chapter.title}</div>
          <div class="progress-container">
            <div class="progress-track"><div class="progress-bar" style="width: ${progress}%"></div></div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        openCoursePlayer(course, chapter);
      });
      continueList.appendChild(card);
    });
  } else {
    continueSection.classList.add('hidden');
  }
}

function renderCourseList() {
  const courseList = document.getElementById('learner-course-list');
  courseList.innerHTML = "";

  const query = document.getElementById('learner-search').value.toLowerCase();
  const courses = getCourses();
  const user = getCurrentUser();

  const filtered = courses.filter(course => {
    if (course.status === 'pending' || course.status === 'rejected') return false;

    const matchTitle = course.title.toLowerCase().includes(query);
    const matchDesc = course.description.toLowerCase().includes(query);
    const matchEducator = course.publisher.toLowerCase().includes(query);
    const matchSkills = course.skills.some(s => s.toLowerCase().includes(query));

    return matchTitle || matchDesc || matchEducator || matchSkills;
  });

  if (filtered.length > 0) {
    filtered.forEach(course => {
      courseList.appendChild(createCourseCard(course, user));
    });
  } else {
    courseList.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 40px 0;">No matching courses found. Try searching another term!</div>`;
  }
}

function createCourseCard(course, user) {
  const progress = getCourseProgressPercent(user.username, course.id);
  const card = document.createElement('div');
  card.className = 'course-card';

  const isCompleted = progress === 100;
  const btnText = progress > 0 ? (isCompleted ? "Review Course ↺" : "Resume Course ➜") : "Start Learning ➜";

  card.innerHTML = `
    <div class="course-card-content">
      <div class="course-card-tag">${course.skills.slice(0, 3).join(', ')}</div>
      <div class="course-card-title">${course.title}</div>
      <div class="course-card-desc">${course.description}</div>
      
      <div class="progress-container" style="margin-bottom: 15px;">
        <div class="progress-info">
          <span>Course Completion</span>
          <span>${progress}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-bar" style="width: ${progress}%"></div>
        </div>
      </div>

      <button class="btn btn-primary btn-sm btn-start-course" style="width: 100%; margin-top: auto;">${btnText}</button>
    </div>
    <div class="course-card-footer">
      <span>Educator: <span class="course-author">@${course.publisher}</span></span>
      <span>${course.chapters.filter(ch => ch.moderationState === 'published' || !ch.moderationState).length} chapters</span>
    </div>
  `;

  card.querySelector('.btn-start-course').addEventListener('click', () => {
    const history = getContinueWatching(user.username);
    const saved = history.find(item => item.courseId === course.id);
    const publishedChapters = course.chapters.filter(ch => ch.moderationState === 'published' || !ch.moderationState);
    let chToOpen = publishedChapters[0];
    if (saved) {
      const match = publishedChapters.find(c => c.id === saved.chapterId);
      if (match) chToOpen = match;
    }
    
    if (!chToOpen) {
      alert("This course has no published chapters available yet.");
      return;
    }
    openCoursePlayer(course, chToOpen);
  });

  return card;
}

export function openCoursePlayer(course, chapter = null) {
  activeCourse = course;
  showView('view-course-player');
  
  document.getElementById('player-sidebar-title').textContent = course.title;
  
  renderChapterSidebar();
  
  const publishedChapters = course.chapters.filter(ch => ch.moderationState === 'published' || !ch.moderationState);

  if (chapter) {
    loadChapter(chapter);
  } else if (publishedChapters.length > 0) {
    loadChapter(publishedChapters[0]);
  }
}

function renderChapterSidebar() {
  const list = document.getElementById('player-sidebar-list');
  list.innerHTML = "";

  const user = getCurrentUser();
  const userProgress = getProgress()[user.username]?.[activeCourse.id] || [];
  const publishedChapters = activeCourse.chapters.filter(ch => ch.moderationState === 'published' || !ch.moderationState);

  publishedChapters.forEach((ch, index) => {
    const li = document.createElement('li');
    const isCompleted = userProgress.includes(ch.id);
    li.className = `chapter-item ${activeChapter && activeChapter.id === ch.id ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;
    
    let typeBadgeClass = 'badge-video';
    if (ch.type === 'notes') typeBadgeClass = 'badge-notes';
    if (ch.type === 'ppt') typeBadgeClass = 'badge-ppt';

    li.innerHTML = `
      <span class="chapter-status-icon">${isCompleted ? '✓' : '○'}</span>
      <span>${ch.title}</span>
      <span class="chapter-type-badge ${typeBadgeClass}">${ch.type}</span>
    `;

    li.addEventListener('click', () => {
      loadChapter(ch);
    });

    list.appendChild(li);
  });

  const overallProgress = getCourseProgressPercent(user.username, activeCourse.id);
  const examLi = document.createElement('li');
  examLi.className = `chapter-item ${overallProgress === 100 ? 'exam-ready' : 'exam-locked'}`;
  examLi.style.marginTop = "15px";
  examLi.style.border = "1px dashed var(--bg-accent)";
  examLi.style.background = overallProgress === 100 ? 'var(--accent-glow)' : 'rgba(0,0,0,0.03)';
  
  examLi.innerHTML = `
    <span class="chapter-status-icon">📝</span>
    <span style="font-weight: bold;">Final Examination</span>
    <span class="chapter-type-badge" style="background:#555; color:#fff;">Exam</span>
  `;

  if (overallProgress === 100) {
    examLi.addEventListener('click', () => {
      startExam();
    });
  } else {
    examLi.style.opacity = "0.5";
    examLi.style.cursor = "not-allowed";
    examLi.title = "Complete all chapters to unlock the exam.";
  }

  list.appendChild(examLi);
}

function loadChapter(chapter) {
  activeChapter = chapter;
  pptCurrentSlideIndex = 0;
  
  const user = getCurrentUser();
  updateContinueWatching(user.username, activeCourse.id, chapter.id);

  document.getElementById('player-chapter-title').textContent = chapter.title;
  document.getElementById('player-chapter-desc').textContent = chapter.content ? chapter.content.substring(0, 100) + "..." : 'Interactive chapter material.';

  const items = document.querySelectorAll('.chapter-item');
  items.forEach(el => el.classList.remove('active'));
  renderChapterSidebar();

  const renderFrame = document.getElementById('render-frame');
  renderFrame.innerHTML = "";

  if (chapter.type === 'video') {
    const container = document.createElement('div');
    container.style.position = 'relative';
    container.style.width = '100%';
    container.style.height = '100%';
    
    const video = document.createElement('video');
    video.className = 'video-element';
    video.controls = true;

    if (uploadedFiles[chapter.id]) {
      video.src = URL.createObjectURL(uploadedFiles[chapter.id]);
    } else {
      video.src = chapter.link || "https://www.w3schools.com/html/mov_bbb.mp4";
    }
    
    video.addEventListener('ended', () => {
      markChapterComplete(user.username, activeCourse.id, chapter.id, true);
      renderChapterSidebar();
      alert("Chapter Completed! Next content unlocked.");
    });

    container.appendChild(video);
    renderFrame.appendChild(container);
  } else if (chapter.type === 'notes') {
    const viewer = document.createElement('div');
    viewer.className = 'doc-viewer';
    
    const notesDiv = document.createElement('div');
    notesDiv.className = 'notes-container';
    notesDiv.innerHTML = formatMarkdown(chapter.content);

    const checkCompleteBtn = document.createElement('button');
    checkCompleteBtn.className = 'btn btn-primary';
    checkCompleteBtn.style.marginTop = '24px';
    checkCompleteBtn.style.alignSelf = 'center';
    checkCompleteBtn.textContent = "Mark Chapter as Read & Complete ✓";
    checkCompleteBtn.addEventListener('click', () => {
      markChapterComplete(user.username, activeCourse.id, chapter.id, true);
      renderChapterSidebar();
      alert("Chapter Completed!");
    });

    viewer.appendChild(notesDiv);
    viewer.appendChild(checkCompleteBtn);
    renderFrame.appendChild(viewer);
  } else if (chapter.type === 'ppt') {
    let slides = [];
    try {
      slides = JSON.parse(chapter.content);
    } catch(e) {
      slides = [
        { title: "Slide 1", body: chapter.content }
      ];
    }

    const viewer = document.createElement('div');
    viewer.className = 'doc-viewer';

    const renderSlide = () => {
      const slide = slides[pptCurrentSlideIndex];
      viewer.innerHTML = `
        <div class="ppt-slide-container">
          <div class="ppt-title">${slide.title}</div>
          <div class="ppt-body">${slide.body}</div>
        </div>
        <div class="ppt-controls">
          <button class="btn btn-secondary btn-sm" id="ppt-prev" ${pptCurrentSlideIndex === 0 ? 'disabled' : ''}>Previous Slide</button>
          <span>Slide ${pptCurrentSlideIndex + 1} of ${slides.length}</span>
          ${pptCurrentSlideIndex === slides.length - 1 ? 
            `<button class="btn btn-primary btn-sm" id="ppt-complete">Complete Slide Deck ✓</button>` : 
            `<button class="btn btn-secondary btn-sm" id="ppt-next">Next Slide</button>`
          }
        </div>
      `;

      const btnPrev = viewer.querySelector('#ppt-prev');
      if (btnPrev) btnPrev.addEventListener('click', () => {
        pptCurrentSlideIndex--;
        renderSlide();
      });

      const btnNext = viewer.querySelector('#ppt-next');
      if (btnNext) btnNext.addEventListener('click', () => {
        pptCurrentSlideIndex++;
        renderSlide();
      });

      const btnComplete = viewer.querySelector('#ppt-complete');
      if (btnComplete) btnComplete.addEventListener('click', () => {
        markChapterComplete(user.username, activeCourse.id, chapter.id, true);
        renderChapterSidebar();
        alert("Chapter Completed!");
      });
    };

    renderSlide();
    renderFrame.appendChild(viewer);
  }

  renderCommentsList();
}

function formatMarkdown(text) {
  if (!text) return "";
  let html = text.replace(/# (.*)/g, '<h1>$1</h1>');
  html = html.replace(/## (.*)/g, '<h2>$1</h2>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/- (.*)/g, '<li>$1</li>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  return html;
}

function renderCommentsList() {
  const list = document.getElementById('player-comments-list');
  list.innerHTML = "";

  const comments = getComments();
  const user = getCurrentUser();

  const filtered = comments.filter(c => c.courseId === activeCourse.id && c.chapterId === activeChapter.id);

  if (filtered.length === 0) {
    list.innerHTML = `<div style="text-align:center; color:var(--text-secondary); padding: 20px 0; font-size:13px;">No doubts asked yet. Be the first to share your thoughts!</div>`;
    return;
  }

  filtered.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));

  filtered.forEach(c => {
    if (c.status !== 'approved' && c.username !== user.username && user.role !== 'moderator') {
      return; 
    }

    const card = document.createElement('div');
    card.className = 'comment-card';

    let statusBadge = "";
    if (c.status === 'pending') {
      statusBadge = `<span class="comment-status status-pending">Pending Review</span>`;
    } else if (c.status === 'rejected') {
      statusBadge = `<span class="comment-status status-rejected">Hidden / Rejected</span>`;
    }

    const timeStr = new Date(c.timestamp).toLocaleString();

    card.innerHTML = `
      <div class="comment-meta">
        <span class="comment-author">
          @${c.username}
          <span class="comment-author-badge">${c.username === activeCourse.publisher ? 'Educator' : 'Student'}</span>
        </span>
        <span class="comment-time">${timeStr}</span>
      </div>
      <div class="comment-content">${c.text}</div>
      ${statusBadge}
    `;

    list.appendChild(card);
  });
}

function handleCommentSubmit() {
  const textarea = document.getElementById('comment-textarea');
  const textVal = textarea.value.trim();
  if (!textVal) return;

  const user = getCurrentUser();
  const safety = checkSafety(textVal);

  const commentObj = {
    id: 'comm-' + Date.now(),
    courseId: activeCourse.id,
    chapterId: activeChapter.id,
    username: user.username,
    text: textVal,
    timestamp: new Date().toISOString(),
    status: safety.isClean ? 'approved' : 'pending'
  };

  addComment(commentObj);
  textarea.value = "";

  if (!safety.isClean) {
    let warningMsg = "⚠️ Your submission has been flagged by moderation and is pending administrator review.";
    if (safety.reason === 'bad_words') {
      warningMsg = "⚠️ Your message was flagged for containing banned offensive words. It will be reviewed by admin moderators.";
    } else if (safety.reason === 'spam_char_flood') {
      warningMsg = "⚠️ Your message was flagged as spam (character flood). It will be reviewed by admin moderators.";
    } else if (safety.reason === 'spam_word_flood') {
      warningMsg = "⚠️ Your message was flagged as spam (word repetition flood). It will be reviewed by admin moderators.";
    } else if (safety.reason === 'unsafe_links') {
      warningMsg = "⚠️ Your message contains unsafe/unrecognized external links. It will be reviewed by admin moderators.";
    }
    alert(warningMsg);
  }

  renderCommentsList();
}

function startExam() {
  if (!activeCourse.exam || activeCourse.exam.length === 0) {
    alert("This course has no examinations published. You receive certificate automatically!");
    issueCertificate();
    return;
  }

  showView('view-exam');
  document.getElementById('exam-course-name').textContent = `${activeCourse.title} - Final Exam`;

  const qList = document.getElementById('exam-questions-list');
  qList.innerHTML = "";

  activeCourse.exam.forEach((q, qIndex) => {
    const qDiv = document.createElement('div');
    qDiv.className = 'exam-question';
    
    let optionsHtml = "";
    q.options.forEach((opt, optIndex) => {
      optionsHtml += `
        <label class="exam-option-label">
          <input type="radio" name="question-${qIndex}" value="${optIndex}" required>
          <span>${opt}</span>
        </label>
      `;
    });

    qDiv.innerHTML = `
      <div class="exam-question-text">${qIndex + 1}. ${q.question}</div>
      <div class="exam-options">
        ${optionsHtml}
      </div>
    `;

    qList.appendChild(qDiv);
  });
}

function handleExamSubmit() {
  const questions = activeCourse.exam;
  let correctCount = 0;

  questions.forEach((q, index) => {
    const selected = document.querySelector(`input[name="question-${index}"]:checked`);
    if (selected) {
      const ansIdx = parseInt(selected.value);
      if (ansIdx === q.correctIndex) {
        correctCount++;
      }
    }
  });

  const percent = Math.round((correctCount / questions.length) * 100);

  if (percent >= 50) {
    issueCertificate(percent);
  } else {
    alert(`❌ Exam Failed. You scored ${percent}% (${correctCount}/${questions.length}). You need 50% or higher to earn a certificate. Please study the materials and try again!`);
    showView('view-course-player');
  }
}

function issueCertificate(score = 100) {
  const user = getCurrentUser();
  const certId = 'cert-' + Math.floor(100000 + Math.random() * 900000);
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const certObj = {
    id: certId,
    username: user.username,
    courseId: activeCourse.id,
    courseTitle: activeCourse.title,
    date: dateStr,
    score: score
  };

  addCertificate(certObj);

  document.getElementById('cert-learner-name').textContent = `${user.firstname} ${user.lastname}`;
  document.getElementById('cert-course-title').textContent = `"${activeCourse.title}"`;
  document.getElementById('cert-date-string').textContent = dateStr;

  document.getElementById('modal-certificate').classList.remove('hidden');
  
  triggerConfetti();
}

function showView(viewId) {
  const sections = ['view-auth', 'view-portal-select', 'view-learner', 'view-educator', 'view-course-player', 'view-exam', 'view-moderation'];
  
  if (viewId === 'view-educator' || viewId === 'view-moderation') {
    document.body.className = 'theme-educator';
  } else {
    document.body.className = 'theme-learner';
  }

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (id === viewId) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });
}

let confettiInterval = null;
function triggerConfetti() {
  cleanupConfetti();
  const colors = ['#f43f5e', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ff7b00'];
  const body = document.body;

  confettiInterval = setInterval(() => {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    p.style.transform = `scale(${Math.random() * 0.8 + 0.4})`;
    
    body.appendChild(p);
    
    setTimeout(() => p.remove(), 3000);
  }, 100);

  setTimeout(cleanupConfetti, 8000);
}

function cleanupConfetti() {
  if (confettiInterval) {
    clearInterval(confettiInterval);
    confettiInterval = null;
  }
  const items = document.querySelectorAll('.confetti-piece');
  items.forEach(el => el.remove());
}