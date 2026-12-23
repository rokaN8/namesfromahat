// View Assignment Module
// Handles login and shows the logged-in user's own assignment

(function() {
    'use strict';

    async function handleLogin(event) {
        event.preventDefault();
        Utils.hideError('login-error');

        const form = event.target;
        const restoreButton = Utils.setBusy(form.querySelector('button[type="submit"]'), 'Logging in…');
        try {
            Session.start(await FirebaseModule.signIn(
                document.getElementById('login-name').value,
                document.getElementById('login-password').value
            ));
            form.reset();
            focusHeading();
            loadAssignment();
        } catch (error) {
            console.error('Login failed:', error);
            Utils.showError('login-error', FirebaseModule.friendlyError(error).message);
        } finally {
            restoreButton();
        }
    }

    async function loadAssignment() {
        const session = Session.get();
        if (!session) return;

        Utils.hideError('view-error');
        document.getElementById('assignment-display').classList.add('hidden');
        document.getElementById('assignment-pending').classList.add('hidden');
        Utils.showLoading('view-loading');
        try {
            const assignment = await FirebaseModule.getAssignment(session.uid);
            // Fetch the whole list rather than one person, so the request doesn't reveal the match
            const participants = await FirebaseModule.getAllParticipants();
            if (!assignment) {
                document.getElementById('waiting-count').textContent = Utils.countParticipants(participants.length) + ' so far';
                document.getElementById('waiting-slips').innerHTML = '<span></span>'.repeat(Math.min(participants.length, 60));
                document.getElementById('assignment-pending').classList.remove('hidden');
                return;
            }

            const { targetId } = await CryptoModule.decryptAssignment(
                session.privateKey, assignment.encryptedAssignment);

            const target = participants.find(p => p.id === targetId);
            if (!target) {
                throw new Error('The person you drew has left the event. Ask the admin to draw again.');
            }

            document.getElementById('target-name').textContent = target.name;
            document.getElementById('assigned-date').textContent = 'Drawn ' + Utils.formatDate(assignment.createdAt);
            setFolded(true);
            document.getElementById('assignment-display').classList.remove('hidden');
        } catch (error) {
            console.error('Failed to load assignment:', error);
            Utils.showError('view-error', FirebaseModule.friendlyError(error).message, loadAssignment);
        } finally {
            Utils.hideLoading('view-loading');
        }
    }

    // The result arrives folded, so nobody nearby sees it until its owner is ready
    function setFolded(isFolded) {
        const slip = document.getElementById('slip');
        slip.classList.toggle('folded', isFolded);
        slip.setAttribute('aria-hidden', String(isFolded));
        document.getElementById('slip-toggle').textContent = isFolded ? 'Unfold Your Slip' : 'Fold It Back Up';
    }

    function toggleSlip() {
        const isFolded = !document.getElementById('slip').classList.contains('folded');
        setFolded(isFolded);
        Utils.announce(isFolded ? 'Slip folded' : 'You drew ' + document.getElementById('target-name').textContent);
    }

    window.addEventListener('viewshown', event => {
        Utils.announce(''); // don't leave a name behind for screen readers
        if (event.detail === 'view') loadAssignment();
    });

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('slip').addEventListener('click', toggleSlip);
        document.getElementById('slip-toggle').addEventListener('click', toggleSlip);

        // The folded slip is one panel tall, so the CSS needs that height to close the gaps
        const panel = document.getElementById('target-name').parentElement;
        new ResizeObserver(() => {
            document.getElementById('slip').style.setProperty('--panel', panel.offsetHeight + 'px');
        }).observe(panel);
    });
})();
