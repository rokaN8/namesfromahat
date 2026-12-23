// Main Application Module
// Handles routing, initialization and the logged-in session

// The session lives in memory only. Refreshing the page logs the user out.
const Session = (function() {
    'use strict';

    let current = null; // { uid, privateKey, isAdmin }

    function start(session) {
        current = session;
        document.body.classList.add('signed-in');
        document.body.classList.toggle('is-admin', session.isAdmin);
    }

    return { start, get: () => current };
})();

(function() {
    'use strict';

    const VIEWS = ['register', 'view', 'participants', 'admin', 'about'];

    /**
     * Navigate to a specific view
     * @param {string} viewName - Name of view (register, view, participants, admin, about)
     */
    window.navigateTo = function(viewName) {
        if (window.location.hash === '#' + viewName) {
            showCurrentView();
        } else {
            window.location.hash = viewName; // triggers showCurrentView
        }
    };

    window.signOut = async function() {
        await FirebaseModule.signOut();
        // Reloading clears the key and anything decrypted from memory
        window.history.replaceState(null, '', '#view');
        window.location.reload();
    };

    function showCurrentView() {
        const hash = window.location.hash.slice(1);
        const session = Session.get();
        let viewName = VIEWS.includes(hash) ? hash : 'register';

        // Convenience only: firestore.rules is what protects the data
        if ((viewName === 'participants' && !session) || (viewName === 'admin' && !session?.isAdmin)) {
            viewName = 'view';
        }

        document.querySelectorAll('.view').forEach(view => {
            view.classList.toggle('active', view.id === `${viewName}-view`);
        });
        window.dispatchEvent(new CustomEvent('viewshown', { detail: viewName }));
    }

    function initializeApp() {
        try {
            CryptoModule.checkCryptoSupport();
            if (typeof firebase === 'undefined') {
                throw new Error('Firebase failed to load. Please check your internet connection.');
            }
            FirebaseModule.initialize();
        } catch (error) {
            console.error('Initialization failed:', error);
            alert('⚠️ Failed to start the application.\n\n' + error.message);
            return;
        }

        window.addEventListener('hashchange', showCurrentView);
        showCurrentView();
    }

    document.addEventListener('DOMContentLoaded', initializeApp);
})();
