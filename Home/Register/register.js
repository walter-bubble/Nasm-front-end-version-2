document.addEventListener('DOMContentLoaded', () => {
    renderNav('register');
    renderFooter();

    document.getElementById('regPassword').addEventListener('input', updateStrength);
    document.getElementById('regForm').addEventListener('submit', handleSubmit);
});

let currentStep = 1;

// =============================
// STEP NAVIGATION
// =============================
function nextStep(step) {
    if (!validateStep(step)) return;
    goToStep(step + 1);
}

function prevStep(step) {
    goToStep(step - 1);
}

function goToStep(step) {
    document.querySelectorAll('.step-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    document.getElementById(`step-${step}`).classList.add('active');

    document.querySelectorAll('.step').forEach(item => {
        const num = parseInt(item.dataset.step);

        item.classList.remove('active', 'done');

        if (num === step) item.classList.add('active');
        if (num < step) item.classList.add('done');
    });

    currentStep = step;
}

// =============================
// VALIDATION
// =============================
function validateStep(step) {

    let valid = true;

    if (step === 1) {

        valid = checkRequired(
            'fullName',
            /^.{3,}$/,
            'Enter your full name.'
        ) && valid;

        valid = checkRequired(
            'nationalId',
            /^\d{6,9}$/,
            'Enter a valid National ID.'
        ) && valid;

        valid = checkRequired(
            'phone',
            /^\+?\d{9,15}$/,
            'Enter a valid phone number.'
        ) && valid;

        const email = document.getElementById('email').value.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('email', 'Enter a valid email address.');
            valid = false;
        } else {
            setError('email', '');
        }
    }

    if (step === 2) {

        valid = checkRequired(
            'farmSize',
            /^[0-9]+(\.[0-9]+)?$/,
            'Enter a valid farm size.'
        ) && valid;

        valid = checkRequired(
            'titleNumber',
            /^.{4,}$/,
            'Enter a valid title number.'
        ) && valid;

        if (!document.getElementById('county').value) {
            setError('county', 'Please select a county.');
            valid = false;
        } else {
            setError('county', '');
        }
    }

    if (step === 3) {

        const password = document.getElementById('regPassword').value;
        const confirm = document.getElementById('confirmPassword').value;

        if (password.length < 8) {
            setError('regPassword', 'Password must be at least 8 characters.');
            valid = false;
        } else {
            setError('regPassword', '');
        }

        if (password !== confirm) {
            setError('confirmPassword', 'Passwords do not match.');
            valid = false;
        } else {
            setError('confirmPassword', '');
        }

        if (!document.getElementById('terms').checked) {
            setError('terms', 'You must accept the Terms and Privacy Policy.');
            valid = false;
        } else {
            setError('terms', '');
        }
    }

    return valid;
}

// =============================
// HELPERS
// =============================
function checkRequired(id, pattern, message) {

    const input = document.getElementById(id);

    const value = input.value.trim();

    if (!value || !pattern.test(value)) {
        input.classList.add('input-error');
        setError(id, message);
        return false;
    }

    input.classList.remove('input-error');
    setError(id, '');

    return true;
}

function setError(id, message) {

    const error = document.getElementById(`err-${id}`);

    if (error) {
        error.textContent = message;
    }
}

// =============================
// PASSWORD STRENGTH
// =============================
function updateStrength() {

    const password = document.getElementById('regPassword').value;

    const meter = document.getElementById('pwdStrength');

    if (!password) {
        meter.className = 'pwd-strength';
        return;
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1)
        meter.className = 'pwd-strength weak';
    else if (score === 2)
        meter.className = 'pwd-strength fair';
    else
        meter.className = 'pwd-strength strong';
}

// =============================
// SHOW/HIDE PASSWORD
// =============================
function toggleRegPwd(inputId, iconId) {

    const input = document.getElementById(inputId);

    const icon = document.getElementById(iconId);

    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fa fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fa fa-eye';
    }
}

// =============================
// REGISTER FARMER
// =============================
async function handleSubmit(e) {

    e.preventDefault();

    if (!validateStep(3)) return;

    const btn = document.getElementById('submitBtn');

    btn.innerHTML =
        '<i class="fa fa-spinner fa-spin"></i> Registering...';

    btn.disabled = true;

    const farmerData = {
        name: document.getElementById('fullName').value.trim(),
        emailAddress: document.getElementById('email').value.trim(),
        password: document.getElementById('regPassword').value,
        nationalId: Number(document.getElementById('nationalId').value),
        phoneNumber: document.getElementById('phone').value.trim(),
        farmSize: Number(document.getElementById('farmSize').value),
        titleNumber: document.getElementById('titleNumber').value.trim(),
        county: document.getElementById('county').value
    };

    try {

        const response = await fetch(
            'http://localhost:8080/api/auth/register',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(farmerData)
            }
        );

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error);
        }

        alert('Registration successful! Please log in.');

        window.location.href = '../login/index.html';

    } catch (err) {

        console.error(err);

        alert(err.message || 'Registration failed.');

    } finally {

        btn.disabled = false;

        btn.innerHTML =
            '<i class="fa fa-check-circle"></i> Complete Registration';
    }
}