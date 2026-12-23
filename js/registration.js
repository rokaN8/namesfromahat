// Registration Module
// Handles participant registration flow

(function() {
    'use strict';

    const MIN_PASSWORD_LENGTH = 12;

    async function handleRegistration(event) {
        event.preventDefault();
        Utils.hideError('registration-error');

        const form = event.target;
        const code = document.getElementById('registration-code').value.trim();
        const name = document.getElementById('name').value.trim().replace(/\s+/g, ' ');
        const password = document.getElementById('password').value;
        const confirmation = document.getElementById('password-confirm').value;

        const problem =
            !code ? 'Please enter the registration code' :
            !Utils.isValidName(name) ? 'Please enter a valid name (2-100 characters)' :
            password.length < MIN_PASSWORD_LENGTH ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters. A short phrase works well.` :
            password !== confirmation ? 'The passwords do not match' : null;
        if (problem) {
            Utils.showError('registration-error', problem);
            return;
        }

        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        Utils.showLoading('registration-loading');
        try {
            Session.start(await FirebaseModule.register(name, password, code));
            form.reset();
            form.classList.add('hidden');
            document.getElementById('registration-success').classList.remove('hidden');
        } catch (error) {
            console.error('Registration failed:', error);
            Utils.showError('registration-error', error.message);
        } finally {
            button.disabled = false;
            Utils.hideLoading('registration-loading');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('registration-form').addEventListener('submit', handleRegistration);
    });
})();
