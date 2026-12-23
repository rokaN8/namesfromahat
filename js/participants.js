// Participants List Module
// Shows registered participants to logged-in users (enforced by firestore.rules)

(function() {
    'use strict';

    async function loadParticipants() {
        Utils.hideError('participants-error');
        Utils.showLoading('participants-loading');
        try {
            const participants = await FirebaseModule.getAllParticipants();
            participants.sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)); // newest first

            document.getElementById('total-participants-count').textContent =
                Utils.countParticipants(participants.length);
            document.getElementById('participants-list-tbody').innerHTML = participants.map((p, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${Utils.sanitizeHTML(Utils.maskName(p.name))}</td>
                    <td class="date">${Utils.formatDate(p.registeredAt)}</td>
                </tr>`).join('');
            document.getElementById('participants-list-container').classList.remove('hidden');
        } catch (error) {
            console.error('Failed to load participants:', error);
            Utils.showError('participants-error', "Couldn't load the participants. " + FirebaseModule.friendlyError(error).message, loadParticipants);
        } finally {
            Utils.hideLoading('participants-loading');
        }
    }

    window.addEventListener('viewshown', event => {
        if (event.detail === 'participants') loadParticipants();
    });
})();
