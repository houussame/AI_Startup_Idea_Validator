/* ============================================
   AI STARTUP IDEA VALIDATOR – Frontend Logic
   ============================================ */

const API_URL = '/validate';

// DOM References
const form = document.getElementById('validator-form');
const submitBtn = document.getElementById('submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');
const formSection = document.getElementById('form-section');
const loadingSection = document.getElementById('loading-section');
const resultsSection = document.getElementById('results-section');
const errorBanner = document.getElementById('error-banner');
const errorMessage = document.getElementById('error-message');
const analysisContent = document.getElementById('analysis-content');
const verdictBanner = document.getElementById('verdict-banner');
const verdictIcon = document.getElementById('verdict-icon');
const verdictValue = document.getElementById('verdict-value');
const resultsMeta = document.getElementById('results-meta');
const newAnalysisBtn = document.getElementById('new-analysis-btn');

// Loading step animation
const loadingStepIds = ['step-1', 'step-2', 'step-3', 'step-4', 'step-5'];
let stepInterval = null;
let currentStep = 0;

function startLoadingSteps() {
    currentStep = 0;
    loadingStepIds.forEach(id => {
        const el = document.getElementById(id);
        el.classList.remove('active', 'done');
    });
    document.getElementById(loadingStepIds[0]).classList.add('active');
    currentStep = 1;

    stepInterval = setInterval(() => {
        if (currentStep < loadingStepIds.length) {
            const prev = document.getElementById(loadingStepIds[currentStep - 1]);
            if (prev) { prev.classList.remove('active'); prev.classList.add('done'); }
            const curr = document.getElementById(loadingStepIds[currentStep]);
            if (curr) curr.classList.add('active');
            currentStep++;
        }
    }, 2000);
}

function stopLoadingSteps() {
    clearInterval(stepInterval);
    loadingStepIds.forEach(id => {
        const el = document.getElementById(id);
        el.classList.remove('active');
        el.classList.add('done');
    });
}

// Field validation
function validateField(id, message) {
    const el = document.getElementById(id);
    const errEl = document.getElementById(`${id}-error`);
    const value = el.value.trim();
    if (!value) {
        el.classList.add('error');
        if (errEl) errEl.textContent = message;
        return false;
    } else {
        el.classList.remove('error');
        if (errEl) errEl.textContent = '';
        return true;
    }
}

function validateForm() {
    const validations = [
        validateField('idea', 'Please describe your startup idea.'),
        validateField('market', 'Please specify your target market.'),
        validateField('problem', 'Please describe the problem being solved.'),
        validateField('revenue', 'Please describe your revenue model.'),
        validateField('budget', 'Please select a budget range.'),
        validateField('skillLevel', 'Please select your technical skill level.'),
    ];
    return validations.every(Boolean);
}

// Live validation clearing on input
['idea', 'market', 'problem', 'revenue', 'budget', 'skillLevel'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
        el.classList.remove('error');
        const errEl = document.getElementById(`${id}-error`);
        if (errEl) errEl.textContent = '';
    });
    el.addEventListener('change', () => {
        el.classList.remove('error');
        const errEl = document.getElementById(`${id}-error`);
        if (errEl) errEl.textContent = '';
    });
});

// Detect verdict from AI response text
function detectVerdict(text) {
    const upper = text.toUpperCase();

    // Look for the verdict section
    const patterns = [
        /verdict[:\s#*]+(go|no[- ]?go|improve)/gi,
        /\*\*(go|no[- ]?go|improve)\*\*/gi,
        /##\s+\d*\.?\s*(?:verdict|go\s*\/\s*improve\s*\/\s*no[ -]?go)[^\n]*(go|no[- ]?go|improve)/gi,
    ];

    let result = null;

    for (const pattern of patterns) {
        pattern.lastIndex = 0;
        const match = pattern.exec(text);
        if (match) {
            const word = match[1] || match[0];
            result = word.toUpperCase().replace(/\s+/g, '');
            break;
        }
    }

    if (!result) {
        // fallback: scan for prominent keywords
        if (upper.includes('NO-GO') || upper.includes('NO GO')) return 'NOGO';
        if (upper.includes('**GO**') || upper.match(/verdict[:\s]+go\b/i)) return 'GO';
        if (upper.includes('IMPROVE')) return 'IMPROVE';
        if (upper.includes('\n**GO') || upper.includes('VERDICT: GO')) return 'GO';
    }

    if (!result) return null;
    if (result.includes('NOGO') || result.includes('NO-GO') || result.includes('NOGO')) return 'NOGO';
    if (result === 'GO') return 'GO';
    if (result.includes('IMPROVE')) return 'IMPROVE';
    return null;
}

function applyVerdict(verdictType) {
    verdictBanner.classList.remove('go', 'improve', 'nogo');
    if (verdictType === 'GO') {
        verdictBanner.classList.add('go');
        verdictIcon.textContent = '✅';
        verdictValue.textContent = 'GO — Strong Potential';
    } else if (verdictType === 'IMPROVE') {
        verdictBanner.classList.add('improve');
        verdictIcon.textContent = '🔧';
        verdictValue.textContent = 'IMPROVE — Needs Refinement';
    } else if (verdictType === 'NOGO') {
        verdictBanner.classList.add('nogo');
        verdictIcon.textContent = '❌';
        verdictValue.textContent = 'NO-GO — Significant Challenges';
    } else {
        verdictBanner.classList.add('improve');
        verdictIcon.textContent = '🤔';
        verdictValue.textContent = 'Review Required';
    }
}

// Show / hide helpers
function showLoading() {
    formSection.style.display = 'none';
    resultsSection.style.display = 'none';
    errorBanner.style.display = 'none';
    loadingSection.style.display = 'flex';
    startLoadingSteps();
}

function hideLoading() {
    loadingSection.style.display = 'none';
    stopLoadingSteps();
}

function showResults(text, ideaTitle) {
    hideLoading();
    formSection.style.display = 'none';
    errorBanner.style.display = 'none';

    // Render markdown
    marked.setOptions({
        breaks: true,
        gfm: true,
    });
    analysisContent.innerHTML = marked.parse(text);

    // Set meta info
    const now = new Date();
    const timeStr = now.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    resultsMeta.textContent = `Generated ${timeStr} · Powered by LLaMA 3 70B`;

    // Detect and apply verdict
    const verdict = detectVerdict(text);
    applyVerdict(verdict);

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showError(message) {
    hideLoading();
    formSection.style.display = 'block';
    resultsSection.style.display = 'none';
    errorMessage.textContent = message;
    errorBanner.style.display = 'flex';
    errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function dismissError() {
    errorBanner.style.display = 'none';
}

// Reset to form
newAnalysisBtn.addEventListener('click', () => {
    resultsSection.style.display = 'none';
    errorBanner.style.display = 'none';
    formSection.style.display = 'block';
    formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Restore submit button state
    submitBtn.disabled = false;
    btnText.style.display = 'flex';
    btnLoading.style.display = 'none';
});

// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    dismissError();

    if (!validateForm()) {
        // Scroll to first error
        const firstError = document.querySelector('.form-input.error, .form-textarea.error, .form-select.error');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }

    // Collect form data
    const payload = {
        idea: document.getElementById('idea').value.trim(),
        market: document.getElementById('market').value.trim(),
        problem: document.getElementById('problem').value.trim(),
        revenue: document.getElementById('revenue').value.trim(),
        budget: document.getElementById('budget').value,
        skillLevel: document.getElementById('skillLevel').value,
    };

    // Disable button
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';

    showLoading();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || `Server error: ${response.status}`);
        }

        if (!data.analysis) {
            throw new Error('No analysis returned from the server. Please try again.');
        }

        showResults(data.analysis, payload.idea);
    } catch (err) {
        console.error('Validation error:', err);
        showError(err.message || 'Failed to validate startup idea. Please check your connection and try again.');
    } finally {
        // Re-enable button
        submitBtn.disabled = false;
        btnText.style.display = 'flex';
        btnLoading.style.display = 'none';
    }
});
