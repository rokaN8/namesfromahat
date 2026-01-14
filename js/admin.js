// Admin Module
// Handles admin authentication and assignment generation

(function() {
    'use strict';

    let isAuthenticated = false;

    /**
     * Handle admin login
     */
    window.adminLogin = async function() {
        const passwordInput = document.getElementById('admin-password');
        const password = passwordInput.value;

        // Hide previous errors
        Utils.hideError('admin-login-error');

        // Check if rate limited
        if (Utils.isRateLimited()) {
            const minutes = Utils.getRemainingLockoutMinutes();
            Utils.showError('admin-login-error',
                `Too many failed attempts. Please try again in ${minutes} minute(s).`);
            return;
        }

        // Validate password input
        if (!password) {
            Utils.showError('admin-login-error', 'Please enter the admin password');
            return;
        }

        try {
            // Hash the password
            const hashedPassword = await CryptoModule.hashPassword(password);

            // Get config from Firestore
            const config = await FirebaseModule.getConfig();

            // Check if admin password is configured
            if (!config.adminPasswordHash) {
                Utils.showError('admin-login-error',
                    'Admin password not configured. Please set up the admin password in Firestore first. See README for instructions.');
                return;
            }

            // Verify password
            if (hashedPassword === config.adminPasswordHash) {
                // Success - reset rate limit
                Utils.resetRateLimit();
                isAuthenticated = true;

                // Clear password input
                passwordInput.value = '';

                // Hide login form, show admin console
                document.getElementById('admin-login').style.display = 'none';
                document.getElementById('admin-console').classList.remove('hidden');

                // Load participants
                await loadParticipants();

            } else {
                // Failed attempt
                const result = Utils.recordFailedAttempt();

                if (result.locked) {
                    Utils.showError('admin-login-error',
                        `Incorrect password. Too many failed attempts. Locked out for ${result.lockoutMinutes} minutes.`);
                } else {
                    Utils.showError('admin-login-error',
                        `Incorrect password. ${result.remainingAttempts} attempt(s) remaining before lockout.`);
                }
            }

        } catch (error) {
            console.error('Admin login failed:', error);
            Utils.showError('admin-login-error', 'Login failed: ' + error.message);
        }
    };

    /**
     * Load and display participants
     */
    async function loadParticipants() {
        try {
            // Fetch participants
            const participants = await FirebaseModule.getAllParticipants();

            // Update participant count
            const countElement = document.getElementById('participant-count');
            countElement.textContent = `${participants.length} participant(s) registered`;

            // Check if assignments have been generated
            const assignmentsExist = await FirebaseModule.checkAssignmentsExist();
            const statusElement = document.getElementById('assignment-status');

            if (assignmentsExist) {
                statusElement.textContent = 'Assignments Generated';
                statusElement.className = 'status-badge completed';

                // Disable generate button
                const generateBtn = document.getElementById('generate-btn');
                generateBtn.disabled = true;
                generateBtn.textContent = 'Assignments Already Generated';
            } else {
                statusElement.textContent = 'Not Generated';
                statusElement.className = 'status-badge pending';
            }

            // Populate table
            const tbody = document.getElementById('participants-tbody');
            tbody.innerHTML = '';

            if (participants.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No participants yet</td></tr>';
                return;
            }

            participants.forEach(participant => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${Utils.sanitizeHTML(participant.name)}</td>
                    <td>${participant.id.substring(0, 8)}</td>
                    <td>${Utils.formatDate(participant.registeredAt)}</td>
                `;
                tbody.appendChild(row);
            });

        } catch (error) {
            console.error('Failed to load participants:', error);
            Utils.showError('admin-error', 'Failed to load participants: ' + error.message);
        }
    }

    /**
     * Generate Secret Santa assignments
     */
    window.generateAssignments = async function() {
        Utils.hideError('admin-error');

        // Confirm action
        if (!Utils.confirm('Are you sure you want to generate Secret Santa assignments?\n\nThis cannot be undone!')) {
            return;
        }

        try {
            // Show loading
            Utils.showLoading('admin-loading');

            // Fetch all participants
            const participants = await FirebaseModule.getAllParticipants();

            // Validate minimum participants
            if (participants.length < 3) {
                Utils.hideLoading('admin-loading');
                Utils.showError('admin-error', 'Need at least 3 participants to generate assignments');
                return;
            }

            // Generate assignments
            console.log(`Generating assignments for ${participants.length} participants...`);
            const assignments = generateSecretSantaAssignments(participants);

            // Encrypt and store assignments
            console.log('Encrypting and storing assignments...');
            for (const assignment of assignments) {
                const giver = participants.find(p => p.id === assignment.giverId);
                const receiver = assignment.receiver;

                // Create assignment data
                const assignmentData = {
                    targetName: receiver.name,
                    targetId: receiver.id,
                    assignedAt: new Date().toISOString()
                };

                // Encrypt with giver's public key
                const encryptedData = await CryptoModule.encryptAssignment(
                    giver.publicKey,
                    assignmentData
                );

                // Store in Firestore
                await FirebaseModule.createAssignment(giver.id, encryptedData);
            }

            // Hide loading
            Utils.hideLoading('admin-loading');

            // Show success message
            const resultElement = document.getElementById('assignment-result');
            resultElement.textContent = `✓ Success! ${participants.length} Secret Santa assignments have been generated and encrypted.`;
            resultElement.classList.remove('hidden');

            // Disable generate button
            const generateBtn = document.getElementById('generate-btn');
            generateBtn.disabled = true;
            generateBtn.textContent = 'Assignments Already Generated';

            // Update status badge
            const statusElement = document.getElementById('assignment-status');
            statusElement.textContent = 'Assignments Generated';
            statusElement.className = 'status-badge completed';

        } catch (error) {
            console.error('Assignment generation failed:', error);
            Utils.hideLoading('admin-loading');
            Utils.showError('admin-error', 'Failed to generate assignments: ' + error.message);
        }
    };

    /**
     * Generate Secret Santa assignments using derangement algorithm
     * @param {Array} participants - Array of participant objects
     * @returns {Array} - Array of assignments { giverId, receiver }
     */
    function generateSecretSantaAssignments(participants) {
        const maxAttempts = 100;
        let attempts = 0;
        let isValid = false;
        let receivers;

        const givers = [...participants];

        while (!isValid && attempts < maxAttempts) {
            // Create a copy of participants for receivers
            receivers = [...participants];

            // Fisher-Yates shuffle
            for (let i = receivers.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
            }

            // Check for valid derangement (no self-assignments)
            isValid = givers.every((giver, index) => giver.id !== receivers[index].id);

            attempts++;
        }

        if (!isValid) {
            throw new Error('Failed to generate valid assignments after maximum attempts. This is very rare!');
        }

        console.log(`Valid assignment found after ${attempts} attempt(s)`);

        // Create assignment array
        return givers.map((giver, index) => ({
            giverId: giver.id,
            receiver: receivers[index]
        }));
    }

    // Set up event listeners when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        // Add enter key support for password
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput) {
            passwordInput.addEventListener('keypress', function(event) {
                if (event.key === 'Enter') {
                    adminLogin();
                }
            });
        }
    });
})();
