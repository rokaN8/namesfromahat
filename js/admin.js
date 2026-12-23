// Admin Module
// Runs the draw. Pairings are encrypted before saving and never shown or logged.
// Admin rights come from admins/{uid} in Firestore (enforced by firestore.rules).

(function() {
    'use strict';

    let settings = null;

    async function loadConsole() {
        Utils.hideError('admin-error');
        if (!settings) Utils.showLoading('admin-loading');
        try {
            const [participants, currentSettings] = await Promise.all([
                FirebaseModule.getAllParticipants(),
                FirebaseModule.getSettings()
            ]);
            settings = currentSettings;

            document.getElementById('participant-count').textContent =
                Utils.countParticipants(participants.length);

            const status = document.getElementById('assignment-status');
            const drawn = settings.assignmentsGenerated;
            status.textContent = drawn ? 'Names drawn' : 'Not drawn yet';
            status.className = 'status-badge ' + (drawn ? 'completed' : 'pending');

            document.getElementById('draw-description').textContent = drawn
                ? `Drawn ${Utils.formatDate(settings.generatedAt)}. Redrawing replaces everyone's result, so only do it if someone forgot their password or needs to be added.`
                : 'Gives everyone a random person and closes registration. You need at least 3 participants. You won\'t be shown who drew whom.';
            const drawButton = document.getElementById('generate-btn');
            drawButton.textContent = drawn ? 'Redraw Everyone' : 'Draw Names';
            drawButton.className = 'btn ' + (drawn ? 'btn-danger' : 'btn-primary');
            document.getElementById('registration-status').textContent =
                !settings.registrationOpen ? 'Closed. Nobody can register.' :
                drawn ? 'Open. Anyone who joins now is only included after a redraw.' :
                'Open. Anyone with the registration code can join.';
            document.getElementById('registration-toggle').textContent =
                settings.registrationOpen ? 'Close Registration' : 'Open Registration';

            document.getElementById('participants-tbody').innerHTML = participants.map(p => `
                <tr>
                    <td>${Utils.sanitizeHTML(p.name)}</td>
                    <td class="date">${Utils.formatDate(p.registeredAt)}</td>
                    <td><button type="button" class="copy-btn" data-id="${Utils.sanitizeHTML(p.id)}">Copy<span class="visually-hidden"> ID for ${Utils.sanitizeHTML(p.name)}</span></button></td>
                </tr>`).join('');
            document.getElementById('admin-console').classList.remove('hidden');
        } catch (error) {
            console.error('Failed to load admin console:', error);
            Utils.showError('admin-error', "Couldn't load the event. " + FirebaseModule.friendlyError(error).message, loadConsole);
        } finally {
            Utils.hideLoading('admin-loading');
        }
    }

    async function copyId(event) {
        const button = event.target.closest('.copy-btn');
        if (!button) return;
        try {
            await navigator.clipboard.writeText(button.dataset.id);
            button.firstChild.data = 'Copied';
            Utils.announce('ID copied');
            setTimeout(() => { button.firstChild.data = 'Copy'; }, 2000);
        } catch (error) {
            window.prompt('Copy this ID:', button.dataset.id);
        }
    }

    window.toggleRegistration = async function() {
        if (!settings) return;
        const restoreButton = Utils.setBusy(document.getElementById('registration-toggle'), 'Saving…');
        try {
            await FirebaseModule.setRegistrationOpen(!settings.registrationOpen);
            restoreButton();
            await loadConsole();
        } catch (error) {
            restoreButton();
            console.error('Failed to update registration:', error);
            Utils.showError('admin-error', "Couldn't change registration. " + FirebaseModule.friendlyError(error).message);
        }
    };

    window.generateAssignments = async function() {
        if (!settings) return;
        const question = settings.assignmentsGenerated
            ? 'Redraw everyone?\n\nEvery result will be replaced, even if people have already bought gifts. Everyone will need to log in again to see who they drew.'
            : 'Draw names now?\n\nThis also closes registration.';
        if (!Utils.confirm(question)) return;

        const result = document.getElementById('assignment-result');
        let errorMessage = null;
        const wasOpen = settings.registrationOpen;
        const restoreButton = Utils.setBusy(document.getElementById('generate-btn'), 'Drawing names…');
        result.classList.add('hidden');
        try {
            // Close registration first so nobody can join after the list is read
            await FirebaseModule.setRegistrationOpen(false);
            const participants = await FirebaseModule.getAllParticipants();
            if (participants.length < 3) {
                if (wasOpen) await FirebaseModule.setRegistrationOpen(true);
                throw new Error('You need at least 3 participants.');
            }

            const encrypted = await Promise.all(
                generateSecretSantaAssignments(participants).map(async ({ giver, receiver }) => ({
                    giverId: giver.id,
                    encryptedAssignment: await CryptoModule.encryptAssignment(
                        giver.publicKey, { targetId: receiver.id })
                }))
            );
            await FirebaseModule.saveDraw(encrypted);

            result.textContent = `Names drawn for ${participants.length} people. Tell everyone to log in and see who they drew.`;
            result.classList.remove('hidden');
        } catch (error) {
            console.error('Assignment generation failed:', error);
            errorMessage = "Couldn't draw names. " + FirebaseModule.friendlyError(error).message;
        } finally {
            restoreButton();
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

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('participants-tbody').addEventListener('click', copyId);
    });
})();
