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
            !code ? ['registration-code', 'Enter the registration code'] :
            !Utils.isValidName(name) ? ['name', 'Enter a name with 2 to 100 characters'] :
            password.length < MIN_PASSWORD_LENGTH ? ['password', `Use at least ${MIN_PASSWORD_LENGTH} characters`] :
            password !== confirmation ? ['password-confirm', "The passwords don't match"] : null;
        if (problem) {
            showProblem(...problem);
            return;
        }

        const restoreButton = Utils.setBusy(form.querySelector('button[type="submit"]'), 'Registering…');
        let failure = null;
        try {
            Session.start(await FirebaseModule.register(name, password, code));
            form.reset();
            document.getElementById('own-name').textContent = name;
            document.getElementById('registration-start').classList.add('hidden');
            document.getElementById('registration-success').classList.remove('hidden');
            focusHeading();
        } catch (error) {
            console.error('Registration failed:', error);
            failure = error;
        } finally {
            restoreButton();
        }

        if (failure?.field) {
            showProblem(failure.field, failure.message);
        } else if (failure) {
            Utils.showError('registration-error', FirebaseModule.friendlyError(failure).message);
        }
    }

    function showProblem(fieldId, message) {
        const input = document.getElementById(fieldId);
        Utils.setFieldError(input, message);
        input.focus();
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('registration-form').addEventListener('submit', handleRegistration);
    });
})();
