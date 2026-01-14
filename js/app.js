// Main Application Module
// Handles routing, initialization, and state management

(function() {
    'use strict';

    /**
     * Navigate to a specific view
     * @param {string} viewName - Name of view (register, view, admin)
     */
    window.navigateTo = function(viewName) {
        // Hide all views
        const views = document.querySelectorAll('.view');
        views.forEach(view => {
            view.classList.remove('active');
        });

        // Show requested view
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('active');
            window.location.hash = viewName;
        }
    };

    /**
     * Handle hash change (browser back/forward)
     */
    function handleHashChange() {
        const hash = window.location.hash.slice(1);
        const validViews = ['register', 'view', 'admin', 'participants'];

        if (validViews.includes(hash)) {
            navigateTo(hash);
        } else {
            navigateTo('register'); // Default view
        }
    }

    /**
     * Check browser compatibility
     */
    function checkBrowserCompatibility() {
        // Check Web Crypto API
        try {
            CryptoModule.checkCryptoSupport();
        } catch (error) {
            alert('⚠️ Your browser does not support the required cryptography features.\n\n' +
                  'Please use a modern browser (Chrome, Firefox, Safari, Edge) and ensure you are using HTTPS.\n\n' +
                  'Note: This will work on http://localhost for development.');
            console.error('Browser compatibility check failed:', error);
        }

        // Check if Firebase is loaded
        if (typeof firebase === 'undefined') {
            alert('⚠️ Firebase SDK failed to load.\n\n' +
                  'Please check your internet connection and try again.');
            console.error('Firebase SDK not loaded');
        }
    }

    /**
     * Initialize the application
     */
    function initializeApp() {
        console.log('Initializing Secret Santa application...');

        // Check browser compatibility
        checkBrowserCompatibility();

        // Initialize Firebase
        try {
            FirebaseModule.initialize();
        } catch (error) {
            console.error('Firebase initialization error:', error);
            alert('⚠️ Failed to initialize the application.\n\n' +
                  'Please ensure firebase-config.js is properly configured.\n\n' +
                  'Error: ' + error.message);
            return;
        }

        // Set up hash change listener
        window.addEventListener('hashchange', handleHashChange);

        // Handle initial hash
        handleHashChange();

        console.log('Application initialized successfully');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
        initializeApp();
    }
})();
