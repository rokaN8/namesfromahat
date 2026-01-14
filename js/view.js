// View Assignment Module
// Handles viewing encrypted assignments with private key

(function() {
    'use strict';

    let currentPrivateKeyData = null;

    /**
     * Handle key file upload
     */
    window.handleKeyFileUpload = async function(event) {
        const file = event.target.files[0];

        if (!file) return;

        try {
            // Read file contents
            const contents = await Utils.readFileAsText(file);

            // Parse JSON
            const data = Utils.parseJSON(contents);

            if (!data) {
                Utils.showError('view-error', 'Invalid key file format. The file must be valid JSON.');
                return;
            }

            // Validate structure
            if (!data.privateKey || !data.participantId) {
                Utils.showError('view-error', 'Invalid key file. Missing required fields (privateKey, participantId).');
                return;
            }

            // Auto-fill participant ID
            document.getElementById('participant-id-input').value = data.participantId;

            // Store key data
            currentPrivateKeyData = data;

            // Clear paste area
            document.getElementById('key-paste').value = '';

            Utils.hideError('view-error');

        } catch (error) {
            console.error('Failed to read key file:', error);
            Utils.showError('view-error', 'Failed to read key file: ' + error.message);
        }
    };

    /**
     * Decrypt and view assignment
     */
    window.decryptAndViewAssignment = async function() {
        Utils.hideError('view-error');

        const participantIdInput = document.getElementById('participant-id-input').value.trim();
        const keyPaste = document.getElementById('key-paste').value.trim();

        // Validate participant ID
        if (!participantIdInput) {
            Utils.showError('view-error', 'Please enter your participant ID');
            return;
        }

        // Get private key (either from file upload or paste)
        let privateKeyData = null;

        if (currentPrivateKeyData) {
            // From file upload
            privateKeyData = currentPrivateKeyData;

            // Verify participant ID matches
            if (privateKeyData.participantId !== participantIdInput) {
                if (!Utils.confirm('The participant ID you entered doesn\'t match the ID in the key file.\n\nDo you want to continue anyway?')) {
                    return;
                }
            }
        } else if (keyPaste) {
            // From paste
            const parsed = Utils.parseJSON(keyPaste);

            if (!parsed) {
                Utils.showError('view-error', 'Invalid JSON format. Please paste valid private key JSON.');
                return;
            }

            if (!parsed.privateKey) {
                Utils.showError('view-error', 'Invalid private key data. Missing "privateKey" field.');
                return;
            }

            privateKeyData = parsed;
        } else {
            Utils.showError('view-error', 'Please upload your private key file or paste your private key JSON.');
            return;
        }

        try {
            // Show loading
            Utils.showLoading('view-loading');

            // Find participant by ID
            const participant = await FirebaseModule.getParticipantById(participantIdInput);

            if (!participant) {
                Utils.hideLoading('view-loading');
                Utils.showError('view-error', 'Invalid participant ID. Please check your participant ID and try again.');
                return;
            }

            // Fetch assignment
            const assignment = await FirebaseModule.getAssignmentByParticipantId(participant.id);

            if (!assignment) {
                Utils.hideLoading('view-loading');
                Utils.showError('view-error', 'Assignments have not been generated yet. Please check back later!');
                return;
            }

            // Decrypt assignment
            console.log('Decrypting assignment...');
            const decryptedData = await CryptoModule.decryptAssignment(
                privateKeyData.privateKey,
                assignment.encryptedAssignment
            );

            // Hide loading
            Utils.hideLoading('view-loading');

            // Display assignment
            displayAssignment(decryptedData);

        } catch (error) {
            console.error('Failed to decrypt assignment:', error);
            Utils.hideLoading('view-loading');

            // Provide helpful error messages
            if (error.message.includes('Wrong private key')) {
                Utils.showError('view-error',
                    'Wrong private key or corrupted data. Please ensure you\'re using the correct private key for this participant ID.');
            } else {
                Utils.showError('view-error', 'Failed to decrypt assignment: ' + error.message);
            }
        }
    };

    /**
     * Display decrypted assignment
     * @param {Object} assignmentData - Decrypted assignment data
     */
    function displayAssignment(assignmentData) {
        // Populate assignment details
        document.getElementById('target-name').textContent = assignmentData.targetName;
        document.getElementById('assigned-date').textContent = 'Assigned: ' + Utils.formatDate(assignmentData.assignedAt);

        // Show assignment card
        document.getElementById('assignment-display').classList.remove('hidden');

        // Scroll to assignment
        document.getElementById('assignment-display').scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }

    /**
     * Clear assignment display and reset form
     */
    window.clearAssignment = function() {
        // Confirm action
        if (!Utils.confirm('Are you sure you want to clear the displayed assignment?\n\nYou will need to enter your private key again to view it.')) {
            return;
        }

        // Clear private key data from memory
        currentPrivateKeyData = null;

        // Clear form inputs
        document.getElementById('participant-id-input').value = '';
        document.getElementById('key-paste').value = '';
        document.getElementById('key-file').value = '';

        // Hide assignment display
        document.getElementById('assignment-display').classList.add('hidden');

        // Hide any errors
        Utils.hideError('view-error');

        // Scroll to top
        document.getElementById('view-view').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };
})();
