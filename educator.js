// Educator Panel Manager for EduShare
import { 
  getCourses, 
  getCurrentUser, 
  getProgress, 
  addCourse, 
  updateCourse, 
  deleteCourse,
  uploadedFiles
} from './state.js';
import { checkSafety } from './moderation.js';

export function initEducator() {
  const formCreateCourse = document.getElementById('form-create-course');
  formCreateCourse.addEventListener('submit', (e) => {
    e.preventDefault();
    handleCreateCourse();
  });

  const formUploadChapter = document.getElementById('form-upload-chapter');
  formUploadChapter.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUploadChapter();
  });

  const uploadContentType = document.getElementById('upload-content-type');
  const uploadContentLabel = document.getElementById('upload-content-label');
  const uploadTextContent = document.getElementById('upload-text-content');

  uploadContentType.addEventListener('change', (e) => {
    const type = e.target.value;
    if (type === 'video') {
      uploadContentLabel.textContent = "Video Tutorial URL (or leave blank if uploading a file)";
      uploadTextContent.placeholder = "e.g. https://www.w3schools.com/html/mov_bbb.mp4";
      uploadTextContent.value = "";
    } else if (type === 'notes') {
      uploadContentLabel.textContent = "Notes Content (Supports markdown syntax headers # and list bullet points - )";
      uploadTextContent.placeholder = "# Welcome to Chapter...\nWrite explanation here...";
      uploadTextContent.value = "";
    } else if (type === 'ppt') {
      uploadContentLabel.textContent = "Slides Structure (JSON Array format)";
      uploadTextContent.placeholder = `[
  {"title": "Slide 1 Title", "body": "Bullet point details here"},
  {"title": "Slide 2 Title", "body": "More slides content"}
]`;
      uploadTextContent.value = "";
    }
  });

  const formBuildExam = document.getElementById('form-build-exam');
  formBuildExam.addEventListener('submit', (e) => {
    e.preventDefault();
    handleBuildExam();
  });

  renderEducatorDashboard();
}

export function renderEducatorDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  document.getElementById('educator-board-title').textContent = `Classroom Board: Prof. ${user.firstname} ${user.lastname} 📋`;

  const courses = getCourses();
  const myCourses = courses.filter(c => c.publisher === user.username);

  const totalCourses = myCourses.length;
  let totalChapters = 0;
  myCourses.forEach(c => {
    totalChapters += c.chapters.length;
  });

  const progress = getProgress();
  const uniqueStudents = new Set();
  
  Object.keys(progress).forEach(studentUsername => {
    const studentProgress = progress[studentUsername];
    myCourses.forEach(c => {
      if (studentProgress[c.id] && studentProgress[c.id].length > 0) {
        uniqueStudents.add(studentUsername);
      }
    });
  });

  document.getElementById('stat-courses').textContent = totalCourses;
  document.getElementById('stat-chapters').textContent = totalChapters;
  document.getElementById('stat-students').textContent = uniqueStudents.size;

  populateCourseDropdowns(myCourses);
  renderMyCourseList(myCourses);
  renderPipelineList(myCourses);
}

function populateCourseDropdowns(courses) {
  const uploadSelect = document.getElementById('upload-course-select');
  const examSelect = document.getElementById('exam-course-select');

  uploadSelect.innerHTML = `<option value="">-- Choose Course --</option>`;
  examSelect.innerHTML = `<option value="">-- Choose Course --</option>`;

  courses.forEach(c => {
    const opt = `<option value="${c.id}">${c.title} ${c.status === 'pending' ? '(Flagged/Pending)' : ''}</option>`;
    uploadSelect.innerHTML += opt;
    examSelect.innerHTML += opt;
  });
}

function renderMyCourseList(courses) {
  const container = document.getElementById('educator-courses-list');
  container.innerHTML = "";

  if (courses.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: rgba(255,255,255,0.6); padding: 40px 0; font-family: var(--font-board);">No courses created yet. Use the 'Create New Course' panel above to initialize your syllabus.</div>`;
    return;
  }

  courses.forEach(course => {
    const card = document.createElement('div');
    card.className = 'course-card';

    let pendingOverlay = "";
    if (course.status === 'pending') {
      pendingOverlay = `<div style="background: rgba(239, 68, 68, 0.15); border: 1.5px solid var(--color-danger); padding: 8px; border-radius: var(--radius-sm); font-size:11px; margin-bottom: 12px; font-weight:600; color:#f87171;">⚠️ Flagged: Pending Moderation Review</div>`;
    }

    card.innerHTML = `
      <div class="course-card-content">
        ${pendingOverlay}
        <div class="course-card-tag">${course.skills.join(', ')}</div>
        <div class="course-card-title" style="color: #fff;">${course.title}</div>
        <div class="course-card-desc" style="color: #94a3b8;">${course.description}</div>
        
        <div style="display: flex; gap: 8px; margin-top: auto; padding-top: 15px;">
          <button class="btn btn-secondary btn-sm btn-edit-course" style="flex:1;">Edit Details</button>
          <button class="btn btn-danger btn-sm btn-delete-course" style="flex:1;">Delete Course</button>
        </div>
      </div>
      <div class="course-card-footer" style="border-color: var(--border-color); color: #94a3b8;">
        <span>${course.chapters.length} chapters uploaded</span>
        <span>${course.exam ? course.exam.length : 0} exam questions</span>
      </div>
    `;

    card.querySelector('.btn-edit-course').addEventListener('click', () => {
      handleEditCourseDetails(course);
    });

    card.querySelector('.btn-delete-course').addEventListener('click', () => {
      if (confirm(`Are you absolutely sure you want to delete "${course.title}"? This will remove all chapters, comments, and student progress metrics.`)) {
        deleteCourse(course.id);
        renderEducatorDashboard();
      }
    });

    container.appendChild(card);
  });
}

function renderPipelineList(courses) {
  const tbody = document.getElementById('educator-pipeline-list');
  tbody.innerHTML = "";

  const myChapters = [];
  courses.forEach(c => {
    c.chapters.forEach(ch => {
      myChapters.push({ course: c, chapter: ch });
    });
  });

  if (myChapters.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: rgba(255,255,255,0.4); padding: 20px;">No uploads in queue. Select a course and upload chapters below.</td></tr>`;
    return;
  }

  myChapters.reverse();

  myChapters.forEach(({ course, chapter }) => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = "1px solid rgba(255,255,255,0.08)";

    const mState = chapter.moderationState || 'published';

    let uploadClass = "completed";
    let aiClass = "inactive";
    let adminClass = "inactive";
    let publishClass = "inactive";

    let aiLabel = "AI Check";
    let adminLabel = "Admin Review";
    let publishLabel = "Publish";

    if (mState === 'uploaded') {
      uploadClass = "active";
    } else if (mState === 'ai_failed') {
      uploadClass = "completed";
      aiClass = "failed";
      aiLabel = `AI Blocked: ${formatFailureReason(chapter.failReason)}`;
    } else if (mState === 'pending_admin') {
      uploadClass = "completed";
      aiClass = "completed";
      adminClass = "active";
      adminLabel = "Admin Reviewing...";
    } else if (mState === 'published') {
      uploadClass = "completed";
      aiClass = "completed";
      adminClass = "completed";
      publishClass = "completed";
      publishLabel = "Published Live!";
    }

    const timelineHtml = `
      <div class="timeline-wrapper">
        <div class="timeline-step ${uploadClass}">
          <div class="timeline-icon">✓</div>
          <span>Upload</span>
        </div>
        <div class="timeline-step ${aiClass}">
          <div class="timeline-icon">${aiClass === 'failed' ? '❌' : 'ai'}</div>
          <span>${aiLabel}</span>
        </div>
        <div class="timeline-step ${adminClass}">
          <div class="timeline-icon">mod</div>
          <span>${adminLabel}</span>
        </div>
        <div class="timeline-step ${publishClass}">
          <div class="timeline-icon">live</div>
          <span>${publishLabel}</span>
        </div>
      </div>
    `;

    tr.innerHTML = `
      <td style="padding: 12px 6px; font-size:12px; color:#e2e8f0;">${course.title}</td>
      <td style="padding: 12px 6px;">
        <div style="font-size:13px; font-weight:600; color:#fff;">${chapter.title}</div>
        <div style="font-size:10px; color:#94a3b8; text-transform:uppercase; margin-top:2px;">Format: ${chapter.type}</div>
      </td>
      <td style="padding: 12px 6px;">${timelineHtml}</td>
    `;

    tbody.appendChild(tr);
  });
}

function formatFailureReason(reason) {
  if (reason === 'bad_words') return "Bad Words Detected";
  if (reason === 'spam_char_flood') return "Character Flood Spam";
  if (reason === 'spam_word_flood') return "Duplicate Word Spam";
  if (reason === 'unsafe_links') return "Unsafe Links Blocked";
  return "Filter Flags";
}

function handleCreateCourse() {
  const user = getCurrentUser();
  const titleInput = document.getElementById('course-title');
  const descInput = document.getElementById('course-desc');
  const skillsInput = document.getElementById('course-skills');

  const titleVal = titleInput.value.trim();
  const descVal = descInput.value.trim();
  const skillsVal = skillsInput.value.split(',').map(s => s.trim()).filter(Boolean);

  const safetyTitle = checkSafety(titleVal);
  const safetyDesc = checkSafety(descVal);
  const isApproved = safetyTitle.isClean && safetyDesc.isClean;

  const courseObj = {
    id: 'course-' + Date.now(),
    title: titleVal,
    description: descVal,
    publisher: user.username,
    skills: skillsVal,
    chapters: [],
    exam: [],
    status: isApproved ? 'approved' : 'pending',
    moderationState: isApproved ? 'published' : 'pending_admin'
  };

  addCourse(courseObj);

  titleInput.value = "";
  descInput.value = "";
  skillsInput.value = "";

  if (!isApproved) {
    alert("⚠️ Course title/description has triggered safety moderation. It will be reviewed by admin moderators.");
  } else {
    alert("Success! New Course Initialized on the Board.");
  }

  renderEducatorDashboard();
}

function handleEditCourseDetails(course) {
  const newTitle = prompt("Update Course Title:", course.title);
  if (newTitle === null) return;
  const newDesc = prompt("Update Course Description:", course.description);
  if (newDesc === null) return;

  const safetyTitle = checkSafety(newTitle);
  const safetyDesc = checkSafety(newDesc);
  const isApproved = safetyTitle.isClean && safetyDesc.isClean;

  course.title = newTitle;
  course.description = newDesc;
  course.status = isApproved ? 'approved' : 'pending';
  course.moderationState = isApproved ? 'published' : 'pending_admin';

  updateCourse(course);
  
  if (!isApproved) {
    alert("⚠️ Update has triggered content filters. The course is hidden until moderators approve it.");
  } else {
    alert("Course details updated successfully.");
  }

  renderEducatorDashboard();
}

function handleUploadChapter() {
  const courseId = document.getElementById('upload-course-select').value;
  const chTitle = document.getElementById('upload-chapter-title').value.trim();
  const chType = document.getElementById('upload-content-type').value;
  const mockFile = document.getElementById('upload-mock-file');
  const textContent = document.getElementById('upload-text-content').value.trim();

  if (!courseId) {
    alert("Please select an active course.");
    return;
  }

  const courses = getCourses();
  const course = courses.find(c => c.id === courseId);
  if (!course) return;

  let fileLink = "";
  if (mockFile && mockFile.files.length > 0) {
    fileLink = `uploads/${mockFile.files[0].name}`;
  } else if (chType === 'video') {
    fileLink = textContent || "https://www.w3schools.com/html/mov_bbb.mp4";
  }

  const chapterId = 'ch-' + Date.now();
  const newChapter = {
    id: chapterId,
    title: chTitle,
    type: chType,
    link: fileLink,
    content: textContent,
    status: 'pending',
    moderationState: 'uploaded',
    completedBy: []
  };

  if (mockFile && mockFile.files.length > 0) {
    uploadedFiles[chapterId] = mockFile.files[0];
  }

  course.chapters.push(newChapter);
  updateCourse(course);
  renderEducatorDashboard();

  document.getElementById('upload-chapter-title').value = "";
  document.getElementById('upload-mock-file').value = "";
  document.getElementById('upload-text-content').value = "";

  setTimeout(() => {
    const freshCourses = getCourses();
    const freshCourse = freshCourses.find(c => c.id === courseId);
    const targetChapter = freshCourse.chapters.find(ch => ch.id === chapterId);
    
    if (!targetChapter) return;

    const safetyTitle = checkSafety(targetChapter.title);
    const safetyContent = checkSafety(targetChapter.content);

    if (!safetyTitle.isClean) {
      targetChapter.moderationState = 'ai_failed';
      targetChapter.failReason = safetyTitle.reason;
      targetChapter.status = 'rejected';
    } else if (!safetyContent.isClean) {
      targetChapter.moderationState = 'ai_failed';
      targetChapter.failReason = safetyContent.reason;
      targetChapter.status = 'rejected';
    } else {
      targetChapter.moderationState = 'pending_admin';
      targetChapter.status = 'pending';
    }

    updateCourse(freshCourse);
    renderEducatorDashboard();
    
    if (targetChapter.moderationState === 'ai_failed') {
      alert(`⚠️ Upload Blocked by AI Safety Scanner!\nReason: ${formatFailureReason(targetChapter.failReason)}`);
    } else {
      alert("✓ AI safety scanner passed. Chapter submitted to Admin Review.");
    }
  }, 1500);
}

function handleBuildExam() {
  const courseId = document.getElementById('exam-course-select').value;
  const qText = document.getElementById('exam-question-text-input').value.trim();
  const opt0 = document.getElementById('exam-opt-0').value.trim();
  const opt1 = document.getElementById('exam-opt-1').value.trim();
  const opt2 = document.getElementById('exam-opt-2').value.trim();
  const opt3 = document.getElementById('exam-opt-3').value.trim();
  const correctIdxVal = parseInt(document.getElementById('exam-correct-idx').value);

  if (!courseId) {
    alert("Please select a course to attach this question.");
    return;
  }

  const courses = getCourses();
  const course = courses.find(c => c.id === courseId);
  if (!course) return;

  const newQuestionObj = {
    question: qText,
    options: [opt0, opt1, opt2, opt3],
    correctIndex: correctIdxVal
  };

  if (!course.exam) course.exam = [];
  course.exam.push(newQuestionObj);

  updateCourse(course);

  document.getElementById('exam-question-text-input').value = "";
  document.getElementById('exam-opt-0').value = "";
  document.getElementById('exam-opt-1').value = "";
  document.getElementById('exam-opt-2').value = "";
  document.getElementById('exam-opt-3').value = "";

  const preview = document.getElementById('exam-questions-preview');
  preview.textContent = `Latest Exam Size for "${course.title}": ${course.exam.length} Questions.`;

  alert("Question successfully appended to the course's final assessment.");
  renderEducatorDashboard();
}