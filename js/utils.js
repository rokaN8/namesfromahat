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

    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        element.textContent = message;
        element.classList.remove('hidden');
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
        return new Date(isoDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function confirm(message) {
        return window.confirm(message);
    }

    // Public API
    return {
        isValidName,
        sanitizeHTML,
        maskName,
        showError,
        hideError,
        showLoading,
        hideLoading,
        formatDate,
        confirm
    };
})();
