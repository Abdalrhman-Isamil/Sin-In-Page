/**
 * script.js — Sign Up Page JavaScript
 * ========================================================================
 * Handles:
 *  - Password show / hide toggles
 *  - Real-time password strength meter
 *  - Client-side form validation (blur & submit)
 *  - Loading state simulation on submit
 *  - Success feedback
 * ========================================================================
 */

'use strict';

/* =========================================================================
   DOM REFERENCES
   Grab all interactive elements once at load time.
   ========================================================================= */
const form             = document.getElementById('signup-form');
const fullnameInput    = document.getElementById('fullname');
const emailInput       = document.getElementById('email');
const passwordInput    = document.getElementById('password');
const confirmInput     = document.getElementById('confirm-password');
const termsCheckbox    = document.getElementById('terms');
const submitBtn        = document.getElementById('submit-btn');
const successMessage   = document.getElementById('success-message');

// Password strength elements
const strengthWidget   = document.getElementById('password-strength');
const strengthBars     = document.querySelectorAll('.strength-bar');
const strengthLabel    = document.getElementById('strength-label');

// Error message containers
const errors = {
  fullname:        document.getElementById('fullname-error'),
  email:           document.getElementById('email-error'),
  password:        document.getElementById('password-error'),
  confirmPassword: document.getElementById('confirm-password-error'),
  terms:           document.getElementById('terms-error'),
};

// Parent <div class="form-group"> elements (for state classes)
const groups = {
  fullname:        document.getElementById('group-fullname'),
  email:           document.getElementById('group-email'),
  password:        document.getElementById('group-password'),
  confirmPassword: document.getElementById('group-confirm-password'),
  terms:           document.getElementById('group-terms'),
};


/* =========================================================================
   UTILITY FUNCTIONS
   ========================================================================= */

/**
 * setFieldState — applies error / success class to a form group
 * and sets the visible error text.
 *
 * @param {string} field   - Key in `groups` / `errors` maps
 * @param {string} state   - 'error' | 'success' | ''
 * @param {string} message - Error text (empty string clears the message)
 */
function setFieldState(field, state, message = '') {
  const group = groups[field];
  const errorEl = errors[field];

  // Reset previous state classes
  group.classList.remove('error', 'success', 'shake');

  if (state === 'error') {
    // Force reflow to re-trigger shake animation
    void group.offsetWidth;
    group.classList.add('error', 'shake');
  } else if (state === 'success') {
    group.classList.add('success');
  }

  errorEl.textContent = message;
}

/**
 * validateEmail — simple but effective RFC-5322 inspired regex.
 *
 * @param {string} value
 * @returns {boolean}
 */
function validateEmail(value) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return regex.test(value.trim());
}

/**
 * getPasswordStrength — evaluates a password and returns a score 0-4.
 * Criteria:
 *   +1 length ≥ 8
 *   +1 contains lowercase
 *   +1 contains uppercase + number
 *   +1 contains special character
 *
 * @param {string} password
 * @returns {number} 0 – 4
 */
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8)                           score++;
  if (/[a-z]/.test(password))                        score++;
  if (/[A-Z]/.test(password) && /\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password))                 score++;
  return score;
}

/**
 * Strength metadata indexed by score (0–4).
 * score 0 → not started / no label shown
 */
const STRENGTH_META = [
  { label: '',       colorClass: '',       labelColor: '' },
  { label: 'Weak',   colorClass: 'weak',   labelColor: '#e05260' },
  { label: 'Fair',   colorClass: 'fair',   labelColor: '#f59e0b' },
  { label: 'Good',   colorClass: 'good',   labelColor: '#3b8af5' },
  { label: 'Strong', colorClass: 'strong', labelColor: '#22a06b' },
];


/* =========================================================================
   PASSWORD STRENGTH METER
   ========================================================================= */

/**
 * updateStrengthMeter — refreshes the bar colours & label text
 * based on a strength score.
 */
function updateStrengthMeter(score) {
  const meta = STRENGTH_META[score] || STRENGTH_META[0];

  // Show / hide the entire widget
  if (score === 0) {
    strengthWidget.classList.remove('visible');
  } else {
    strengthWidget.classList.add('visible');
  }

  // Update each bar
  strengthBars.forEach((bar, index) => {
    // Reset all colour classes
    bar.classList.remove('weak', 'fair', 'good', 'strong');

    // Activate bars up to the current score
    if (index < score) {
      bar.classList.add(meta.colorClass);
    }
  });

  // Update label text and colour
  strengthLabel.textContent = meta.label;
  strengthLabel.style.color = meta.labelColor;
}

// Listen for input on the password field to update the meter
passwordInput.addEventListener('input', () => {
  const score = getPasswordStrength(passwordInput.value);
  updateStrengthMeter(score);

  // If confirm field already has a value, re-validate match in real time
  if (confirmInput.value.length > 0) {
    validateConfirmPassword();
  }
});


/* =========================================================================
   FIELD VALIDATORS
   Each validator returns true = valid, false = invalid,
   and calls setFieldState internally.
   ========================================================================= */

/** Validate Full Name */
function validateFullName() {
  const value = fullnameInput.value.trim();

  if (value === '') {
    setFieldState('fullname', 'error', 'Full name is required.');
    return false;
  }
  if (value.length < 2) {
    setFieldState('fullname', 'error', 'Name must be at least 2 characters.');
    return false;
  }
  if (value.length > 60) {
    setFieldState('fullname', 'error', 'Name must not exceed 60 characters.');
    return false;
  }
  if (!/^[A-Za-z\s'\-]+$/.test(value)) {
    setFieldState('fullname', 'error', 'Please enter a valid name (letters only).');
    return false;
  }

  setFieldState('fullname', 'success');
  return true;
}

/** Validate Email */
function validateEmail_field() {
  const value = emailInput.value.trim();

  if (value === '') {
    setFieldState('email', 'error', 'Email address is required.');
    return false;
  }
  if (!validateEmail(value)) {
    setFieldState('email', 'error', 'Please enter a valid email address.');
    return false;
  }

  setFieldState('email', 'success');
  return true;
}

/** Validate Password */
function validatePassword() {
  const value = passwordInput.value;

  if (value === '') {
    setFieldState('password', 'error', 'Password is required.');
    updateStrengthMeter(0);
    return false;
  }
  if (value.length < 8) {
    setFieldState('password', 'error', 'Password must be at least 8 characters.');
    return false;
  }

  setFieldState('password', 'success');
  return true;
}

/** Validate Confirm Password */
function validateConfirmPassword() {
  const value = confirmInput.value;
  const original = passwordInput.value;

  if (value === '') {
    setFieldState('confirmPassword', 'error', 'Please confirm your password.');
    return false;
  }
  if (value !== original) {
    setFieldState('confirmPassword', 'error', 'Passwords do not match.');
    return false;
  }

  setFieldState('confirmPassword', 'success');
  return true;
}

/** Validate Terms checkbox */
function validateTerms() {
  if (!termsCheckbox.checked) {
    setFieldState('terms', 'error', 'You must accept the Terms of Service to continue.');
    return false;
  }

  setFieldState('terms', 'success', '');
  return true;
}


/* =========================================================================
   REAL-TIME BLUR VALIDATION
   Validate each field as soon as the user leaves it (blur event).
   ========================================================================= */

fullnameInput.addEventListener('blur', validateFullName);
emailInput.addEventListener('blur', validateEmail_field);
passwordInput.addEventListener('blur', validatePassword);
confirmInput.addEventListener('blur', validateConfirmPassword);
termsCheckbox.addEventListener('change', validateTerms);

// Clear error on re-focus so user isn't nagged before typing
fullnameInput.addEventListener('focus', () => setFieldState('fullname', ''));
emailInput.addEventListener('focus', () => setFieldState('email', ''));
passwordInput.addEventListener('focus', () => setFieldState('password', ''));
confirmInput.addEventListener('focus', () => setFieldState('confirmPassword', ''));


/* =========================================================================
   PASSWORD SHOW / HIDE TOGGLES
   ========================================================================= */

/**
 * setupPasswordToggle — wires up a show/hide button for a password input.
 *
 * @param {string} toggleId  - ID of the toggle <button>
 * @param {string} inputId   - ID of the <input type="password">
 */
function setupPasswordToggle(toggleId, inputId) {
  const toggleBtn = document.getElementById(toggleId);
  const inputEl   = document.getElementById(inputId);

  if (!toggleBtn || !inputEl) return;

  const eyeIcon    = toggleBtn.querySelector('.icon-eye');
  const eyeOffIcon = toggleBtn.querySelector('.icon-eye-off');

  toggleBtn.addEventListener('click', () => {
    const isPassword = inputEl.type === 'password';

    // Toggle input type
    inputEl.type = isPassword ? 'text' : 'password';

    // Swap icons
    eyeIcon.classList.toggle('hidden', isPassword);
    eyeOffIcon.classList.toggle('hidden', !isPassword);

    // Update accessible label
    toggleBtn.setAttribute(
      'aria-label',
      isPassword ? 'Hide password' : 'Show password'
    );

    // Return focus to the input for better UX
    inputEl.focus();
  });
}

// Initialize both password toggles
setupPasswordToggle('toggle-password', 'password');
setupPasswordToggle('toggle-confirm-password', 'confirm-password');


/* =========================================================================
   FORM SUBMISSION
   ========================================================================= */

form.addEventListener('submit', async (event) => {
  // Always prevent default — we handle submission ourselves
  event.preventDefault();

  // --- Run all validators and collect results ---
  const isFullNameValid    = validateFullName();
  const isEmailValid       = validateEmail_field();
  const isPasswordValid    = validatePassword();
  const isConfirmValid     = validateConfirmPassword();
  const isTermsValid       = validateTerms();

  const isFormValid =
    isFullNameValid &&
    isEmailValid    &&
    isPasswordValid &&
    isConfirmValid  &&
    isTermsValid;

  // If any field is invalid, stop here
  if (!isFormValid) {
    // Scroll to and focus the first invalid field
    const firstErrorGroup = document.querySelector('.form-group.error');
    if (firstErrorGroup) {
      const firstInput = firstErrorGroup.querySelector('input');
      if (firstInput) firstInput.focus({ preventScroll: false });
    }
    return;
  }

  // --- Simulate async form submission --- */
  submitBtn.disabled = true;
  submitBtn.classList.add('loading');

  try {
    // Simulated network delay (replace with real fetch() call)
    await simulateApiCall({
      fullname: fullnameInput.value.trim(),
      email:    emailInput.value.trim(),
      // Never log real passwords in production!
    });

    // --- Success state ---
    form.querySelectorAll('input, button[type="submit"]').forEach(el => {
      el.disabled = true;
    });

    submitBtn.classList.remove('loading');

    // Show success message
    successMessage.classList.remove('hidden');
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  } catch (err) {
    // --- Handle server error ---
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Show a generic error on the email field (e.g., duplicate account)
    setFieldState('email', 'error', err.message || 'Something went wrong. Please try again.');
  }
});


/* =========================================================================
   SIMULATE API CALL
   Replace this function with a real fetch() in production.
   ========================================================================= */

/**
 * simulateApiCall — pretends to make a network request.
 * Always resolves successfully after 1.4 seconds.
 *
 * @param {object} data - Form data payload
 * @returns {Promise<void>}
 */
function simulateApiCall(data) {
  return new Promise((resolve, reject) => {
    // Log payload (remove in production)
    console.log('[SignUp] Submitting:', data);

    // Simulate 1.4s network latency then succeed
    setTimeout(() => {
      resolve();

      // To test an error response, uncomment the line below and comment resolve():
      // reject(new Error('This email is already registered.'));
    }, 1400);
  });
}
