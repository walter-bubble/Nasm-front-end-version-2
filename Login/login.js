document.addEventListener('DOMContentLoaded', () => {
    renderNav('login');
    renderFooter();

    document.getElementById('loginForm')
        .addEventListener('submit', handleLogin);
});

// ----------------------------
// Login
// ----------------------------
async function handleLogin(e) {

    e.preventDefault();

    const emailAddress = document
        .getElementById("emailAddress")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value;

    clearErrors();

    let valid = true;

    // Email validation
    if (!emailAddress) {

        setError(
            "emailAddress",
            "Email address is required."
        );

        valid = false;

    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {

        setError(
            "emailAddress",
            "Enter a valid email address."
        );

        valid = false;
    }

    // Password validation
    if (!password) {

        setError(
            "password",
            "Password is required."
        );

        valid = false;
    }

    if (!valid) return;

    const btn = document.getElementById("loginBtn");

    btn.disabled = true;

    btn.innerHTML =
        '<i class="fa fa-spinner fa-spin"></i> Signing In...';

    try {

        const response = await fetch(
            "http://localhost:8080/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    emailAddress,
                    password
                })
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result);
        }

        // Save JWT

        localStorage.setItem("token", result);

        localStorage.setItem(
            "emailAddress",
            emailAddress
        );

        // Redirect

        window.location.href =
            "../dashboard/index.html";

    } catch (error) {

        alert(error.message);

        btn.disabled = false;

        btn.innerHTML =
            '<i class="fa fa-sign-in-alt"></i> Sign In';
    }

}

// ----------------------------
// Password Toggle
// ----------------------------
function togglePassword() {

    const input =
        document.getElementById("password");

    const eye =
        document.getElementById("eyeIcon");

    if (input.type === "password") {

        input.type = "text";

        eye.className =
            "fa fa-eye-slash";

    } else {

        input.type = "password";

        eye.className =
            "fa fa-eye";

    }

}

// ----------------------------
// Errors
// ----------------------------
function setError(id, message) {

    const error =
        document.getElementById("err-" + id);

    if (error) {

        error.textContent = message;
    }

}

function clearErrors() {

    document
        .querySelectorAll(".field-error")
        .forEach(error => {

            error.textContent = "";

        });

}