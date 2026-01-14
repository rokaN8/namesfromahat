// Participants List Module
// Handles viewing list of registered participants (secured by registration code)

(function() {
    'use strict';

    let isVerified = false;

    /**
     * Verify registration code and load participants
     */
    window.verifyAndLoadParticipants = async function() {
        const codeInput = document.getElementById('participants-code');
        const code = codeInput.value.trim();

        // Hide previous errors
        Utils.hideError('participants-login-error');

        // Validate code input
        if (!code) {
            Utils.showError('participants-login-error', 'Please enter the registration code');
            return;
        }

        try {
            // Hash the code
            const hashedCode = await CryptoModule.hashPassword(code);

            // Fetch config and verify
            const config = await FirebaseModule.getConfig();
            if (!config.registrationCodeHash) {
                Utils.showError('participants-login-error',
                    'Registration code not configured. Please contact the admin.');
                return;
            }

            if (hashedCode !== config.registrationCodeHash) {
                Utils.showError('participants-login-error',
                    'Invalid registration code. Please try again.');
                return;
            }

            // Code is valid - mark as verified and load participants
            isVerified = true;

            // Hide login form, show participants list
            document.getElementById('participants-login').style.display = 'none';
            document.getElementById('participants-list-container').classList.remove('hidden');

            // Load participants
            await loadParticipants();

        } catch (error) {
            console.error('Verification failed:', error);
            Utils.showError('participants-login-error',
                'Verification failed: ' + error.message);
        }
    };

    /**
     * Load and display all participants
     */
    async function loadParticipants() {
        try {
            // Show loading
            Utils.showLoading('participants-loading');

            // Fetch all participants from Firestore
            const participants = await FirebaseModule.getAllParticipants();

            // Hide loading
            Utils.hideLoading('participants-loading');

            // Update count
            const countElement = document.getElementById('total-participants-count');
            countElement.textContent = `${participants.length} participant(s) registered`;

            // Populate table
            const tbody = document.getElementById('participants-list-tbody');
            tbody.innerHTML = '';

            if (participants.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No participants yet</td></tr>';
                return;
            }

            // Sort by registration date (newest first)
            participants.sort((a, b) =>
                new Date(b.registeredAt) - new Date(a.registeredAt)
            );

            // Add each participant to table
            participants.forEach((participant, index) => {
                const row = document.createElement('tr');

                let row2 = participant.hasAssignment ? "&#9989;" : "&#10060;";

                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${Utils.sanitizeHTML(participant.name)}</td>
                    <td>${Utils.formatDate(participant.registeredAt)}</td>                   
                    ${row2}                    
                `;
                tbody.appendChild(row);
            });

        } catch (error) {
            console.error('Failed to load participants:', error);
            Utils.hideLoading('participants-loading');
            Utils.showError('participants-error',
                'Failed to load participants: ' + error.message);
        }
    }

    /**
     * Reset view when navigating away
     */
    function resetView() {
        isVerified = false;
        document.getElementById('participants-code').value = '';
        document.getElementById('participants-login').style.display = 'block';
        document.getElementById('participants-list-container').classList.add('hidden');
        Utils.hideError('participants-login-error');
        Utils.hideError('participants-error');
    }

    // Reset when navigating away from participants view
    window.addEventListener('hashchange', function() {
        const currentView = window.location.hash.slice(1);
        if (currentView !== 'participants' && isVerified) {
            resetView();
        }
    });
})();
