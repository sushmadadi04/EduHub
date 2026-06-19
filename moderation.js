// Moderation Engine & Panel for EduShare
import { 
  getCourses, 
  getComments, 
  updateCourse, 
  updateComment 
} from './state.js';

const BANNED_WORDS = [
  'abuse', 'offensive', 'garbage', 'trash', 'stupid', 'idiot', 
  'fuck', 'shit', 'bitch', 'asshole', 'kill', 'hate', 'spam'
];

const SAFE_DOMAINS = [
  'youtube.com', 
  'wikipedia.org', 
  'edushare.edu', 
  'w3schools.com', 
  'github.com'
];

export function checkSafety(text) {
  if (!text) return { isClean: true, reason: null };
  const lowercase = text.toLowerCase().trim();

  // RULE A: Bad Words Checks
  const hasBannedWord = BANNED_WORDS.some(word => {
    const regex = new RegExp(`\\b${word}\\b|${word}`, 'i');
    return regex.test(lowercase);
  });
  if (hasBannedWord) {
    return { isClean: false, reason: 'bad_words' };
  }

  // RULE B: Spam Checks
  const repeatCharRegex = /([a-zA-Z!?.])\1{4,}/;
  if (repeatCharRegex.test(lowercase)) {
    return { isClean: false, reason: 'spam_char_flood' };
  }

  const tokens = lowercase.split(/\s+/);
  const wordCounts = {};
  let wordSpam = false;
  tokens.forEach(tok => {
    if (tok.length > 2) {
      wordCounts[tok] = (wordCounts[tok] || 0) + 1;
      if (wordCounts[tok] >= 5) {
        wordSpam = true;
      }
    }
  });
  if (wordSpam) {
    return { isClean: false, reason: 'spam_word_flood' };
  }

  // RULE C: Unsafe Links Checks
  const urlRegex = /https?:\/\/[^\s]+|www\.[^\s]+/gi;
  const foundUrls = lowercase.match(urlRegex);

  if (foundUrls && foundUrls.length > 0) {
    let hasUnsafeLink = false;
    foundUrls.forEach(urlStr => {
      const domainMatch = urlStr.replace(/https?:\/\/(www\.)?/, '').replace(/www\./, '').split('/')[0];
      const isDomainSafe = SAFE_DOMAINS.some(safeDomain => {
        return domainMatch === safeDomain || domainMatch.endsWith('.' + safeDomain);
      });
      if (!isDomainSafe) {
        hasUnsafeLink = true;
      }
    });

    if (hasUnsafeLink) {
      return { isClean: false, reason: 'unsafe_links' };
    }
  }

  return { isClean: true, reason: null };
}

export function checkTextClean(text) {
  return checkSafety(text).isClean;
}

export function initModeration() {
  renderModerationConsole();
  window.addEventListener('edushare_comments_changed', renderModerationConsole);
  window.addEventListener('edushare_courses_changed', renderModerationConsole);
}

export function renderModerationConsole() {
  const tbody = document.getElementById('moderation-requests-list');
  if (!tbody) return;

  tbody.innerHTML = "";

  const courses = getCourses();
  const comments = getComments();

  const flaggedCourses = courses.filter(c => c.status === 'pending' || c.moderationState === 'pending_admin');

  const flaggedChapters = [];
  courses.forEach(c => {
    c.chapters.forEach(ch => {
      if (ch.status === 'pending' || ch.moderationState === 'pending_admin') {
        flaggedChapters.push({ course: c, chapter: ch });
      }
    });
  });

  const flaggedComments = comments.filter(c => c.status === 'pending');

  const totalFlaggedCount = flaggedComments.length + flaggedCourses.length + flaggedChapters.length;

  if (totalFlaggedCount === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 30px;">All content clean! No pending moderation requests.</td></tr>`;
    return;
  }

  flaggedCourses.forEach(course => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>Course Proposal</strong></td>
      <td>
        <div><strong>Title:</strong> ${course.title}</div>
        <div style="font-size: 11px; color: var(--text-secondary); margin-top:4px;">${course.description}</div>
      </td>
      <td>@${course.publisher}</td>
      <td><span class="comment-status status-pending">Pending Admin Review</span></td>
      <td>
        <div style="display:flex; gap: 6px;">
          <button class="btn btn-primary btn-sm btn-approve">Approve</button>
          <button class="btn btn-danger btn-sm btn-reject">Reject</button>
        </div>
      </td>
    `;

    tr.querySelector('.btn-approve').addEventListener('click', () => {
      course.status = 'approved';
      course.moderationState = 'published';
      course.chapters.forEach(ch => {
        if (ch.moderationState === 'pending_admin') {
          ch.moderationState = 'published';
          ch.status = 'approved';
        }
      });
      updateCourse(course);
      alert(`Approved course: "${course.title}"`);
      renderModerationConsole();
    });

    tr.querySelector('.btn-reject').addEventListener('click', () => {
      if (confirm(`Reject and delete course: "${course.title}"?`)) {
        let currentCourses = getCourses();
        currentCourses = currentCourses.filter(c => c.id !== course.id);
        localStorage.setItem('edushare_courses', JSON.stringify(currentCourses));
        window.dispatchEvent(new CustomEvent('edushare_courses_changed'));
        alert("Course proposal rejected.");
      }
    });

    tbody.appendChild(tr);
  });

  flaggedChapters.forEach(({ course, chapter }) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>Chapter Upload</strong></td>
      <td>
        <div><strong>Course:</strong> ${course.title}</div>
        <div><strong>Chapter Title:</strong> ${chapter.title}</div>
        <div style="font-size:11px; color:var(--text-secondary)">${chapter.content ? chapter.content.substring(0, 100) : ''}...</div>
      </td>
      <td>@${course.publisher}</td>
      <td><span class="comment-status status-pending">Pending Admin Review</span></td>
      <td>
        <div style="display:flex; gap: 6px;">
          <button class="btn btn-primary btn-sm btn-approve">Approve</button>
          <button class="btn btn-danger btn-sm btn-reject">Reject</button>
        </div>
      </td>
    `;

    tr.querySelector('.btn-approve').addEventListener('click', () => {
      chapter.status = 'approved';
      chapter.moderationState = 'published';
      updateCourse(course);
      alert(`Approved chapter: "${chapter.title}"`);
      renderModerationConsole();
    });

    tr.querySelector('.btn-reject').addEventListener('click', () => {
      if (confirm(`Reject and delete chapter "${chapter.title}" from course "${course.title}"?`)) {
        course.chapters = course.chapters.filter(ch => ch.id !== chapter.id);
        updateCourse(course);
        alert("Chapter upload rejected.");
        renderModerationConsole();
      }
    });

    tbody.appendChild(tr);
  });

  flaggedComments.forEach(comm => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>Doubt/Comment</strong></td>
      <td>
        <div style="font-style: italic;">"${comm.text}"</div>
        <div style="font-size: 10px; color: var(--text-secondary); margin-top:4px;">Course ID: ${comm.courseId} | Chapter ID: ${comm.chapterId}</div>
      </td>
      <td>@${comm.username}</td>
      <td><span class="comment-status status-pending">Pending Approval</span></td>
      <td>
        <div style="display:flex; gap: 6px;">
          <button class="btn btn-primary btn-sm btn-approve">Approve</button>
          <button class="btn btn-danger btn-sm btn-reject">Reject</button>
        </div>
      </td>
    `;

    tr.querySelector('.btn-approve').addEventListener('click', () => {
      comm.status = 'approved';
      updateComment(comm);
      alert("Comment approved and published.");
      renderModerationConsole();
    });

    tr.querySelector('.btn-reject').addEventListener('click', () => {
      if (confirm("Reject and delete this comment?")) {
        comm.status = 'rejected';
        updateComment(comm);
        alert("Comment rejected.");
        renderModerationConsole();
      }
    });

    tbody.appendChild(tr);
  });
}