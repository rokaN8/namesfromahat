// Admin Module
// Runs the draw. Pairings are encrypted before saving and never shown or logged.
// Admin rights come from admins/{uid} in Firestore (enforced by firestore.rules).

(function() {
    'use strict';

    let settings = null;

    async function loadConsole() {
        Utils.hideError('admin-error');
        try {
            const [participants, currentSettings] = await Promise.all([
                FirebaseModule.getAllParticipants(),
                FirebaseModule.getSettings()
            ]);
            settings = currentSettings;

            document.getElementById('participant-count').textContent =
                `${participants.length} participant(s) registered`;

            const status = document.getElementById('assignment-status');
            status.textContent = settings.assignmentsGenerated ? 'Assignments Generated' : 'Not Generated';
            status.className = 'status-badge ' + (settings.assignmentsGenerated ? 'completed' : 'pending');

            document.getElementById('generate-btn').textContent =
                settings.assignmentsGenerated ? 'Redraw Everyone' : 'Generate Assignments';
            document.getElementById('registration-status').textContent =
                settings.registrationOpen ? 'Registration is open.' : 'Registration is closed.';
            document.getElementById('registration-toggle').textContent =
                settings.registrationOpen ? 'Close Registration' : 'Open Registration';

            document.getElementById('participants-tbody').innerHTML = participants.map(p => `
                <tr>
                    <td>${Utils.sanitizeHTML(p.name)}</td>
                    <td>${Utils.sanitizeHTML(p.id)}</td>
                    <td>${Utils.formatDate(p.registeredAt)}</td>
                </tr>`).join('');
        } catch (error) {
            console.error('Failed to load admin console:', error);
            Utils.showError('admin-error', 'Failed to load: ' + error.message);
        }
    }

    window.toggleRegistration = async function() {
        if (!settings) return;
        try {
            await FirebaseModule.setRegistrationOpen(!settings.registrationOpen);
            await loadConsole();
        } catch (error) {
            console.error('Failed to update registration:', error);
            Utils.showError('admin-error', 'Failed to update registration: ' + error.message);
        }
    };

    window.generateAssignments = async function() {
        if (!settings) return;
        const question = settings.assignmentsGenerated
            ? 'Redraw everyone?\n\nEVERY existing pairing will be replaced, even if people have already bought gifts. Everyone will need to log in again to see their new match.'
            : 'Generate the pairings now?\n\nThis also closes registration.';
        if (!Utils.confirm(question)) return;

        const button = document.getElementById('generate-btn');
        const result = document.getElementById('assignment-result');
        let errorMessage = null;
        button.disabled = true;
        result.classList.add('hidden');
        Utils.showLoading('admin-loading');
        try {
            // Close registration first so nobody can join after the list is read
            await FirebaseModule.setRegistrationOpen(false);
            const participants = await FirebaseModule.getAllParticipants();
            if (participants.length < 3) {
                await FirebaseModule.setRegistrationOpen(true);
                throw new Error('Need at least 3 participants. Registration has been reopened.');
            }

            const encrypted = await Promise.all(
                generateSecretSantaAssignments(participants).map(async ({ giver, receiver }) => ({
                    giverId: giver.id,
                    encryptedAssignment: await CryptoModule.encryptAssignment(
                        giver.publicKey, { targetId: receiver.id })
                }))
            );
            await FirebaseModule.saveDraw(encrypted);

            result.textContent = `✓ Success! ${participants.length} random pairings have been generated and encrypted.`;
            result.classList.remove('hidden');
        } catch (error) {
            console.error('Assignment generation failed:', error);
            errorMessage = 'Failed to generate assignments: ' + error.message;
        } finally {
            button.disabled = false;
            Utils.hideLoading('admin-loading');
        }

        await loadConsole();
        if (errorMessage) Utils.showError('admin-error', errorMessage);
    };

    /**
     * Shuffle until nobody has themselves (about 3 tries on average)
     * @param {Array} participants - Array of participant objects
     * @returns {Array} - Array of pairings { giver, receiver }
     */
    function generateSecretSantaAssignments(participants) {
        for (let attempt = 0; attempt < 100; attempt++) {
            const receivers = [...participants];

            // Fisher-Yates shuffle
            for (let i = receivers.length - 1; i > 0; i--) {
                const j = CryptoModule.randomInt(i + 1);
                [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
            }

            if (participants.every((giver, i) => giver.id !== receivers[i].id)) {
                return participants.map((giver, i) => ({ giver, receiver: receivers[i] }));
            }
        }
        throw new Error('Could not find a valid draw. Please try again.');
    }

    window.addEventListener('viewshown', event => {
        if (event.detail === 'admin') loadConsole();
    });
})();
