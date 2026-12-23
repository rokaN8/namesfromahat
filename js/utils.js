// Utility Functions Module
// Validation and UI helpers

const Utils = (function() {
    'use strict';

    function isValidName(name) {
        return name.length >= 2 && name.length <= 100;
    }

    /**
     * Escape a string for use in HTML text
     */
    function sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * First two characters plus four stars, so the length isn't revealed either.
     * Display only: the full name is still in the data sent to the browser.
     */
    function maskName(name) {
        return Array.from(name).slice(0, 2).join('') + '****';
    }

    /**
     * @param {Function} [retry] - Adds a "Try Again" button that calls this
     */
    function showError(elementId, message, retry) {
        const element = document.getElementById(elementId);
        element.textContent = message;
        if (retry) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-secondary';
            button.textContent = 'Try Again';
            button.addEventListener('click', retry);
            element.append(button);
        }
        element.classList.remove('hidden');
    }

    /**
     * Show a message under a field, or clear it with an empty message.
     * Each field has an element with the ID "<field id>-error".
     */
    function setFieldError(input, message) {
        const element = document.getElementById(input.id + '-error');
        if (!element) return;
        element.textContent = message;
        input.setAttribute('aria-invalid', String(Boolean(message)));
    }

    /** Read a message to screen readers */
    function announce(message) {
        document.getElementById('announcer').textContent = message;
    }

    /**
     * Disable a button and show what it's doing
     * @returns {Function} - Call it to restore the button
     */
    function setBusy(button, message) {
        const label = button.textContent;
        button.disabled = true;
        button.textContent = message;
        announce(message);
        return () => {
            button.disabled = false;
            button.textContent = label;
            announce('');
        };
    }

    function hideError(elementId) {
        document.getElementById(elementId).classList.add('hidden');
    }

    function showLoading(elementId) {
        document.getElementById(elementId).classList.remove('hidden');
    }

    function hideLoading(elementId) {
        document.getElementById(elementId).classList.add('hidden');
    }

    function formatDate(isoDate) {
        return new Date(isoDate).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    }

    function countParticipants(count) {
        return `${count} ${count === 1 ? 'participant' : 'participants'} registered`;
    }

    function confirm(message) {
        return window.confirm(message);
    }

    // Show the browser's own validation messages under the fields instead of in bubbles
    document.addEventListener('invalid', event => {
        event.preventDefault();
        setFieldError(event.target, event.target.validationMessage);
        if (event.target.form.querySelector('input:invalid') === event.target) event.target.focus();
    }, true);

    document.addEventListener('input', event => setFieldError(event.target, ''));

    // Submitting starts fresh: clear messages left from the last attempt
    document.addEventListener('submit', event => {
        event.target.querySelectorAll('[aria-invalid="true"]').forEach(input => setFieldError(input, ''));
    }, true);

    function showPasswords(checkbox, visible) {
        checkbox.dataset.shows.split(' ').forEach(id => {
            document.getElementById(id).type = visible ? 'text' : 'password';
        });
    }

    document.addEventListener('change', event => {
        if (event.target.dataset.shows) showPasswords(event.target, event.target.checked);
    });

    document.addEventListener('reset', event => {
        event.target.querySelectorAll('[data-shows]').forEach(checkbox => showPasswords(checkbox, false));
    });

    // Public API
    return {
        isValidName,
        sanitizeHTML,
        maskName,
        showError,
        setFieldError,
        announce,
        setBusy,
        countParticipants,
        hideError,
        showLoading,
        hideLoading,
        formatDate,
        confirm
    };
})();
