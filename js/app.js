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

    /**
     * Update the page title and move focus to the visible heading,
     * so screen reader and keyboard users notice the change
     */
    window.focusHeading = function() {
        const heading = [...document.querySelectorAll('.view.active h2')].find(h2 => h2.offsetParent);
        document.title = heading.textContent + ' - Names from a Hat';
        heading.focus();
    };

    function showCurrentView() {
        const hash = window.location.hash.slice(1);
        const session = Session.get();
        let viewName = VIEWS.includes(hash) ? hash : 'register';

        // Convenience only: firestore.rules is what protects the data
        if ((viewName === 'participants' && !session) || (viewName === 'admin' && !session?.isAdmin)
            || (viewName === 'register' && session)) {
            viewName = 'view';
            window.history.replaceState(null, '', '#view');
        }

        document.querySelectorAll('.view').forEach(view => {
            view.classList.toggle('active', view.id === `${viewName}-view`);
        });
        document.querySelectorAll('nav a').forEach(link => {
            if (link.hash === '#' + viewName) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        window.dispatchEvent(new CustomEvent('viewshown', { detail: viewName }));
    }

    function initializeApp() {
        try {
            CryptoModule.checkCryptoSupport();
            if (typeof firebase === 'undefined') {
                throw new Error('Check your internet connection and reload the page.');
            }
            FirebaseModule.initialize();
        } catch (error) {
            console.error('Initialization failed:', error);
            document.querySelector('.view.active').classList.remove('active');
            Utils.showError('app-error', "The site couldn't start. " + error.message);
            return;
        }

        window.addEventListener('hashchange', () => {
            showCurrentView();
            focusHeading();
        });
        // Clicking the current page's link refreshes its data
        document.querySelector('nav').addEventListener('click', event => {
            if (event.target.hash && event.target.hash === window.location.hash) showCurrentView();
        });
        showCurrentView();
    }

    document.addEventListener('DOMContentLoaded', initializeApp);
})();
