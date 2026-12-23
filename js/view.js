// View Assignment Module
// Handles login and shows the logged-in user's own assignment

(function() {
    'use strict';

    async function handleLogin(event) {
        event.preventDefault();
        Utils.hideError('view-error');

        const form = event.target;
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        Utils.showLoading('view-loading');
        try {
            Session.start(await FirebaseModule.signIn(
                document.getElementById('login-name').value,
                document.getElementById('login-password').value
            ));
            form.reset();
            await loadAssignment();
        } catch (error) {
            console.error('Login failed:', error);
            Utils.showError('view-error', error.message);
        } finally {
            button.disabled = false;
            Utils.hideLoading('view-loading');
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
            if (!assignment) {
                document.getElementById('assignment-pending').classList.remove('hidden');
                return;
            }

            const { targetId } = await CryptoModule.decryptAssignment(
                session.privateKey, assignment.encryptedAssignment);

            // Fetch the whole list rather than one person, so the request doesn't reveal the match
            const target = (await FirebaseModule.getAllParticipants()).find(p => p.id === targetId);
            if (!target) {
                throw new Error('Your match has left the draw. Please ask the admin to redraw.');
            }

            document.getElementById('target-name').textContent = target.name;
            document.getElementById('assigned-date').textContent = 'Assigned: ' + Utils.formatDate(assignment.createdAt);
            document.getElementById('assignment-display').classList.remove('hidden');
        } catch (error) {
            console.error('Failed to load assignment:', error);
            Utils.showError('view-error', error.message);
        } finally {
            Utils.hideLoading('view-loading');
        }
    }

    window.addEventListener('viewshown', event => {
        if (event.detail === 'view') loadAssignment();
    });

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
    });
})();
