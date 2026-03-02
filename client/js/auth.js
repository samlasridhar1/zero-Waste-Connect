// js/auth.js
import { registerUser, loginUser } from './api.js';
import { showToast } from './ui.js';

const handleLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('login-btn');
    const OriginalText = btn.innerHTML;

    if (!email || !password) {
        showToast('Please enter email and password', 'error');
        return;
    }

    try {
        btn.innerHTML = '<div class="loader mx-auto"></div>';
        btn.disabled = true;

        const data = await loginUser({ email, password });

        // Save to local storage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));

        showToast('Login successful! Redirecting...');

        setTimeout(() => {
            window.location.href = `dashboard-${data.role}.html`;
        }, 1000);

    } catch (error) {
        showToast(error.message, 'error');
        btn.innerHTML = OriginalText;
        btn.disabled = false;
    }
};

const handleRegister = async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const btn = document.getElementById('register-btn');
    const OriginalText = btn.innerHTML;

    if (!name || !email || !password || !role) {
        showToast('Please fill all required fields', 'error');
        return;
    }

    try {
        btn.innerHTML = '<div class="loader mx-auto"></div>';
        btn.disabled = true;

        // Optional: Get location if browser supports, else just send empty or dummy
        // For MVP, we'll assign a dummy location or prompt user depending on role later.
        const location = { lat: 40.7128, lng: -74.0060 }; // Dummy NY location for MVP

        const data = await registerUser({ name, email, password, role, phone, address, location });

        // Save to local storage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));

        showToast('Registration successful! Redirecting...');

        setTimeout(() => {
            window.location.href = `dashboard-${data.role}.html`;
        }, 1000);

    } catch (error) {
        showToast(error.message, 'error');
        btn.innerHTML = OriginalText;
        btn.disabled = false;
    }
};

export { handleLogin, handleRegister };
