// Utility Functions Module
// Validation, error handling, and helper functions

const Utils = (function() {
    'use strict';

    /**
     * Validate email format
     * @param {string} email - Email to validate
     * @returns {boolean} - True if valid
     */
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate name (non-empty, reasonable length)
     * @param {string} name - Name to validate
     * @returns {boolean} - True if valid
     */
    function isValidName(name) {
        return name && name.trim().length >= 2 && name.trim().length <= 100;
    }

    /**
     * Validate participant ID format (Firestore document ID)
     * @param {string} id - Participant ID to validate
     * @returns {boolean} - True if valid
     */
    function isValidParticipantId(id) {
        // Firestore document IDs are typically 20 characters, alphanumeric
        return id && id.length >= 10 && id.length <= 30 && /^[a-zA-Z0-9]+$/.test(id);
    }

    /**
     * Validate JSON string
     * @param {string} jsonString - JSON string to validate
     * @returns {Object|null} - Parsed object or null if invalid
     */
    function parseJSON(jsonString) {
        try {
            return JSON.parse(jsonString);
        } catch (error) {
            return null;
        }
    }

    /**
     * Sanitize string for HTML display
     * @param {string} str - String to sanitize
     * @returns {string} - Sanitized string
     */
    function sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * Show error message in a container
     * @param {string} elementId - ID of error message container
     * @param {string} message - Error message to display
     */
    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.classList.remove('hidden');
        }
    }

    /**
     * Hide error message in a container
     * @param {string} elementId - ID of error message container
     */
    function hideError(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.add('hidden');
        }
    }

    /**
     * Show loading spinner
     * @param {string} elementId - ID of loading spinner container
     */
    function showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.remove('hidden');
        }
    }

    /**
     * Hide loading spinner
     * @param {string} elementId - ID of loading spinner container
     */
    function hideLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.add('hidden');
        }
    }

    /**
     * Format date to readable string
     * @param {string} isoDate - ISO date string
     * @returns {string} - Formatted date
     */
    function formatDate(isoDate) {
        const date = new Date(isoDate);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Download data as JSON file
     * @param {Object} data - Data to download
     * @param {string} filename - Filename for download
     */
    function downloadJSON(data, filename) {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     * @returns {Promise<boolean>} - True if successful
     */
    async function copyToClipboard(text) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // Fallback for older browsers
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                const success = document.execCommand('copy');
                document.body.removeChild(textarea);
                return success;
            }
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            return false;
        }
    }

    /**
     * Read file as text
     * @param {File} file - File object
     * @returns {Promise<string>} - File contents as string
     */
    function readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                resolve(e.target.result);
            };

            reader.onerror = (e) => {
                reject(new Error('Failed to read file'));
            };

            reader.readAsText(file);
        });
    }

    /**
     * Show confirmation dialog
     * @param {string} message - Confirmation message
     * @returns {boolean} - True if confirmed
     */
    function confirm(message) {
        return window.confirm(message);
    }

    /**
     * Get rate limit info from localStorage
     * @returns {Object} - { attempts: number, lockedUntil: number|null }
     */
    function getRateLimitInfo() {
        const data = localStorage.getItem('adminRateLimit');
        if (!data) {
            return { attempts: 0, lockedUntil: null };
        }

        try {
            return JSON.parse(data);
        } catch {
            return { attempts: 0, lockedUntil: null };
        }
    }

    /**
     * Update rate limit info in localStorage
     * @param {Object} info - Rate limit info
     */
    function setRateLimitInfo(info) {
        localStorage.setItem('adminRateLimit', JSON.stringify(info));
    }

    /**
     * Check if admin is rate limited
     * @returns {boolean} - True if locked out
     */
    function isRateLimited() {
        const info = getRateLimitInfo();
        if (!info.lockedUntil) return false;

        const now = Date.now();
        if (now < info.lockedUntil) {
            return true;
        }

        // Lockout expired, reset
        setRateLimitInfo({ attempts: 0, lockedUntil: null });
        return false;
    }

    /**
     * Record failed admin login attempt
     * @returns {Object} - { locked: boolean, remainingAttempts: number, lockoutMinutes: number }
     */
    function recordFailedAttempt() {
        const info = getRateLimitInfo();
        const maxAttempts = 5;
        const lockoutMinutes = 15;

        info.attempts = (info.attempts || 0) + 1;

        if (info.attempts >= maxAttempts) {
            info.lockedUntil = Date.now() + (lockoutMinutes * 60 * 1000);
            setRateLimitInfo(info);
            return {
                locked: true,
                remainingAttempts: 0,
                lockoutMinutes: lockoutMinutes
            };
        }

        setRateLimitInfo(info);
        return {
            locked: false,
            remainingAttempts: maxAttempts - info.attempts,
            lockoutMinutes: 0
        };
    }

    /**
     * Reset rate limit info (on successful login)
     */
    function resetRateLimit() {
        setRateLimitInfo({ attempts: 0, lockedUntil: null });
    }

    /**
     * Get remaining lockout time in minutes
     * @returns {number} - Minutes remaining
     */
    function getRemainingLockoutMinutes() {
        const info = getRateLimitInfo();
        if (!info.lockedUntil) return 0;

        const now = Date.now();
        const remaining = info.lockedUntil - now;

        if (remaining <= 0) return 0;

        return Math.ceil(remaining / (60 * 1000));
    }

    // Public API
    return {
        isValidEmail,
        isValidName,
        isValidParticipantId,
        parseJSON,
        sanitizeHTML,
        showError,
        hideError,
        showLoading,
        hideLoading,
        formatDate,
        downloadJSON,
        copyToClipboard,
        readFileAsText,
        confirm,
        isRateLimited,
        recordFailedAttempt,
        resetRateLimit,
        getRemainingLockoutMinutes
    };
})();
