// Auth Flow Manager for EduShare
import { getUsers, registerUser, setCurrentUser } from './state.js';

let phoneOtpCode = "";
let emailOtpCode = "";
let isPhoneVerified = false;
let isEmailVerified = false;

let activeOtpTarget = "";

const skillsKnownList = [];
const skillsToLearnList = [];

export function initAuth() {
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const formLogin = document.getElementById('form-login');
  const formSignup = document.getElementById('form-signup');
  const authTitle = document.getElementById('auth-title');

  const occupationSelect = document.getElementById('signup-occupation');
  const groupCollege = document.getElementById('group-college');
  const groupStudentFields = document.getElementById('group-student-fields');

  const btnSendPhoneOtp = document.getElementById('btn-send-phone-otp');
  const btnSendEmailOtp = document.getElementById('btn-send-email-otp');
  const phoneOtpStatus = document.getElementById('phone-otp-status');
  const emailOtpStatus = document.getElementById('email-otp-status');

  const modalOtp = document.getElementById('modal-otp');
  const modalOtpClose = document.getElementById('modal-otp-close');
  const otpCodeBox = document.getElementById('otp-code-box');
  const otpInput = document.getElementById('otp-input');
  const btnVerifyOtp = document.getElementById('btn-verify-otp');
  const otpModalTitle = document.getElementById('otp-modal-title');
  const otpModalDesc = document.getElementById('otp-modal-desc');

  const inputSkillsKnown = document.getElementById('input-skills-known');
  const containerSkillsKnown = document.getElementById('container-skills-known');
  const inputSkillsLearn = document.getElementById('input-skills-learn');
  const containerSkillsLearn = document.getElementById('container-skills-learn');

  isPhoneVerified = false;
  isEmailVerified = false;
  skillsKnownList.length = 0;
  skillsToLearnList.length = 0;

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    formLogin.classList.remove('hidden');
    formSignup.classList.add('hidden');
    authTitle.textContent = "Welcome to EduShare";
  });

  tabSignup.addEventListener('click', () => {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    formSignup.classList.remove('hidden');
    formLogin.classList.add('hidden');
    authTitle.textContent = "Create an Account";
  });

  occupationSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'Student') {
      groupCollege.classList.remove('hidden');
      groupStudentFields.classList.remove('hidden');
      document.getElementById('signup-college').setAttribute('required', 'true');
      document.getElementById('signup-branch').setAttribute('required', 'true');
    } else if (val === 'Educator') {
      groupCollege.classList.remove('hidden');
      groupStudentFields.classList.add('hidden');
      document.getElementById('signup-college').setAttribute('required', 'true');
      document.getElementById('signup-branch').removeAttribute('required');
    } else {
      groupCollege.classList.add('hidden');
      groupStudentFields.classList.add('hidden');
      document.getElementById('signup-college').removeAttribute('required');
      document.getElementById('signup-branch').removeAttribute('required');
    }
  });

  btnSendPhoneOtp.addEventListener('click', () => {
    const mobileInput = document.getElementById('signup-mobile');
    const mobileNum = mobileInput.value.trim();
    if (!mobileNum) {
      alert("Please enter a valid mobile number first.");
      return;
    }
    activeOtpTarget = "phone";
    phoneOtpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    otpModalTitle.textContent = "Mobile Verification";
    otpModalDesc.innerHTML = `We have sent a simulated verification code to your mobile number:<br><strong>${mobileNum}</strong>.`;
    otpCodeBox.textContent = `CODE: ${phoneOtpCode}`;
    otpInput.value = "";
    
    modalOtp.classList.remove('hidden');
  });

  btnSendEmailOtp.addEventListener('click', () => {
    const emailInput = document.getElementById('signup-email');
    const emailAddr = emailInput.value.trim();
    if (!emailAddr || !emailInput.checkValidity()) {
      alert("Please enter a valid email address first.");
      return;
    }
    activeOtpTarget = "email";
    emailOtpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    otpModalTitle.textContent = "Email Verification";
    otpModalDesc.innerHTML = `We have sent a simulated verification code to your email address:<br><strong>${emailAddr}</strong>.`;
    otpCodeBox.textContent = `CODE: ${emailOtpCode}`;
    otpInput.value = "";
    
    modalOtp.classList.remove('hidden');
  });

  modalOtpClose.addEventListener('click', () => {
    modalOtp.classList.add('hidden');
  });

  btnVerifyOtp.addEventListener('click', () => {
    const enteredCode = otpInput.value.trim();
    if (activeOtpTarget === 'phone') {
      if (enteredCode === phoneOtpCode) {
        isPhoneVerified = true;
        btnSendPhoneOtp.textContent = "Verified ✓";
        btnSendPhoneOtp.style.background = "var(--color-success)";
        btnSendPhoneOtp.style.color = "#fff";
        btnSendPhoneOtp.disabled = true;
        phoneOtpStatus.classList.remove('hidden');
        phoneOtpStatus.textContent = "Phone Verified Successfully!";
        phoneOtpStatus.style.color = "var(--color-success)";
        modalOtp.classList.add('hidden');
      } else {
        alert("Incorrect OTP code. Please check and try again.");
      }
    } else if (activeOtpTarget === 'email') {
      if (enteredCode === emailOtpCode) {
        isEmailVerified = true;
        btnSendEmailOtp.textContent = "Verified ✓";
        btnSendEmailOtp.style.background = "var(--color-success)";
        btnSendEmailOtp.style.color = "#fff";
        btnSendEmailOtp.disabled = true;
        emailOtpStatus.classList.remove('hidden');
        emailOtpStatus.textContent = "Email Verified Successfully!";
        emailOtpStatus.style.color = "var(--color-success)";
        modalOtp.classList.add('hidden');
      } else {
        alert("Incorrect OTP code. Please check and try again.");
      }
    }
  });

  function setupTagsInput(inputElement, containerElement, tagsList) {
    inputElement.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const value = inputElement.value.replace(/,/g, '').trim();
        if (value && !tagsList.includes(value)) {
          tagsList.push(value);
          renderTags(containerElement, inputElement, tagsList);
        }
        inputElement.value = "";
      }
    });
  }

  function renderTags(container, inputEl, list) {
    const existingTags = container.querySelectorAll('.tag');
    existingTags.forEach(t => t.remove());

    list.forEach((tagText, index) => {
      const tagDiv = document.createElement('div');
      tagDiv.className = 'tag';
      tagDiv.innerHTML = `${tagText} <span data-index="${index}">&times;</span>`;
      
      tagDiv.querySelector('span').addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'));
        list.splice(idx, 1);
        renderTags(container, inputEl, list);
      });
      
      container.insertBefore(tagDiv, inputEl);
    });
  }

  setupTagsInput(inputSkillsKnown, containerSkillsKnown, skillsKnownList);
  setupTagsInput(inputSkillsLearn, containerSkillsLearn, skillsToLearnList);

  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const usernameVal = document.getElementById('login-username').value.trim();
    const passwordVal = document.getElementById('login-password').value;

    const users = getUsers();
    const matchedUser = users.find(u => u.username === usernameVal && u.password === passwordVal);

    if (matchedUser) {
      setCurrentUser(matchedUser);
      formLogin.reset();
    } else {
      alert("Invalid username or password. Please try again.");
    }
  });

  formSignup.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!isPhoneVerified) {
      alert("Please verify your Mobile Number using the OTP verification code first.");
      return;
    }
    if (!isEmailVerified) {
      alert("Please verify your Email Address using the OTP verification code first.");
      return;
    }

    const pass = document.getElementById('signup-password').value;
    const confirmPass = document.getElementById('signup-confirm-password').value;
    if (pass !== confirmPass) {
      alert("Passwords do not match. Please re-enter.");
      return;
    }

    const usernameVal = document.getElementById('signup-username').value.trim();
    const firstnameVal = document.getElementById('signup-firstname').value.trim();
    const lastnameVal = document.getElementById('signup-lastname').value.trim();
    const dobVal = document.getElementById('signup-dob').value;
    const mobileVal = document.getElementById('signup-mobile').value.trim();
    const emailVal = document.getElementById('signup-email').value.trim();
    const occupationVal = occupationSelect.value;
    const collegeVal = document.getElementById('signup-college').value.trim();
    const yearVal = document.getElementById('signup-year').value;
    const branchVal = document.getElementById('signup-branch').value.trim();

    const role = (occupationVal === 'Educator') ? 'educator' : 'learner';

    const newUser = {
      username: usernameVal,
      password: pass,
      firstname: firstnameVal,
      lastname: lastnameVal,
      dob: dobVal,
      mobile: mobileVal,
      email: emailVal,
      occupation: occupationVal,
      college: collegeVal,
      year: occupationVal === 'Student' ? yearVal : undefined,
      branch: occupationVal === 'Student' ? branchVal : undefined,
      skillsKnown: [...skillsKnownList],
      skillsToLearn: [...skillsToLearnList],
      role: role
    };

    try {
      registerUser(newUser);
      setCurrentUser(newUser);
      
      formSignup.reset();
      isPhoneVerified = false;
      isEmailVerified = false;
      skillsKnownList.length = 0;
      skillsToLearnList.length = 0;
      
      btnSendPhoneOtp.textContent = "Send OTP";
      btnSendPhoneOtp.style.background = "";
      btnSendPhoneOtp.style.color = "";
      btnSendPhoneOtp.disabled = false;
      phoneOtpStatus.classList.add('hidden');

      btnSendEmailOtp.textContent = "Send OTP";
      btnSendEmailOtp.style.background = "";
      btnSendEmailOtp.style.color = "";
      btnSendEmailOtp.disabled = false;
      emailOtpStatus.classList.add('hidden');
      
      tabLogin.click();

    } catch (err) {
      alert(err.message);
    }
  });
}