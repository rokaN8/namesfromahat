// Registration Module
// Handles participant registration flow

(function() {
    'use strict';

    let currentPrivateKey = null;
    let currentParticipantData = null;

    /**
     * Handle registration form submission
     */
    async function handleRegistration(event) {
        event.preventDefault();

        const registrationCodeInput = document.getElementById('registration-code');
        const nameInput = document.getElementById('name');
        const registrationCode = registrationCodeInput.value.trim();
        const name = nameInput.value.trim();

        // Hide previous errors
        Utils.hideError('registration-error');

        // Validate registration code
        if (!registrationCode) {
            Utils.showError('registration-error', 'Please enter the registration code');
            return;
        }

        // Validate inputs
        if (!Utils.isValidName(name)) {
            Utils.showError('registration-error', 'Please enter a valid name (2-100 characters)');
            return;
        }

        try {
            // Show loading
            Utils.showLoading('registration-loading');

            // Verify registration code
            console.log('Verifying registration code...');
            const hashedCode = await CryptoModule.hashPassword(registrationCode);

            // Fetch config and verify
            const config = await FirebaseModule.getConfig();
            if (!config.registrationCodeHash) {
                Utils.hideLoading('registration-loading');
                Utils.showError('registration-error', 'Registration code not configured. Please contact the admin.');
                return;
            }

            if (hashedCode !== config.registrationCodeHash) {
                Utils.hideLoading('registration-loading');
                Utils.showError('registration-error', 'Invalid registration code. Please check and try again.');
                return;
            }

            // Generate key pair
            console.log('Generating cryptographic keys...');
            const keyPair = await CryptoModule.generateKeyPair();

            // Create participant in Firestore
            console.log('Saving registration...');
            const participantId = await FirebaseModule.createParticipant(name, keyPair.publicKey);

            // Store private key and data for display
            currentPrivateKey = keyPair.privateKey;
            currentParticipantData = {
                id: participantId,
                name: name
            };

            // Hide loading
            Utils.hideLoading('registration-loading');

            // Show success screen
            displaySuccessScreen();

        } catch (error) {
            console.error('Registration failed:', error);
            Utils.hideLoading('registration-loading');
            Utils.showError('registration-error', 'Registration failed: ' + error.message);
        }
    }

    /**
     * Display success screen with private key
     */
    function displaySuccessScreen() {
        // Hide registration form
        document.getElementById('registration-form').style.display = 'none';

        // Show success screen
        const successScreen = document.getElementById('registration-success');
        successScreen.classList.remove('hidden');

        // Display private key
        const privateKeyData = {
            name: currentParticipantData.name,
            participantId: currentParticipantData.id,
            privateKey: currentPrivateKey,
            createdAt: new Date().toISOString()
        };

        const privateKeyDisplay = document.getElementById('private-key-display');
        privateKeyDisplay.value = JSON.stringify(privateKeyData, null, 2);
    }

    /**
     * Download private key as JSON file
     */
    window.downloadPrivateKey = function() {
        if (!currentPrivateKey || !currentParticipantData) {
            alert('No private key available to download');
            return;
        }

        const privateKeyData = {
            name: currentParticipantData.name,
            participantId: currentParticipantData.id,
            privateKey: currentPrivateKey,
            createdAt: new Date().toISOString()
        };

        // Sanitize filename
        const safeName = currentParticipantData.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
        const filename = `secretsanta-${safeName}-privatekey.json`;

        Utils.downloadJSON(privateKeyData, filename);

        // Show confirmation
        alert('✓ Private key downloaded successfully!\n\nKeep this file safe - you\'ll need it to view your Secret Santa assignment.');
    };

    /**
     * Copy private key to clipboard
     */
    window.copyPrivateKey = async function() {
        const privateKeyDisplay = document.getElementById('private-key-display');
        const text = privateKeyDisplay.value;

        const success = await Utils.copyToClipboard(text);

        if (success) {
            alert('✓ Private key copied to clipboard!\n\nMake sure to save it somewhere safe.');
        } else {
            alert('❌ Failed to copy to clipboard.\n\nPlease manually select and copy the key.');
        }
    };

    /**
     * Reset registration form
     */
    window.resetRegistration = function() {
        // Clear current data
        currentPrivateKey = null;
        currentParticipantData = null;

        // Clear form inputs
        document.getElementById('registration-code').value = '';
        document.getElementById('name').value = '';

        // Hide success screen
        document.getElementById('registration-success').classList.add('hidden');

        // Show registration form
        document.getElementById('registration-form').style.display = 'block';

        // Clear private key display
        document.getElementById('private-key-display').value = '';

        // Hide any errors
        Utils.hideError('registration-error');
    };

    // Set up event listeners when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        const registrationForm = document.getElementById('registration-form');
        if (registrationForm) {
            registrationForm.addEventListener('submit', handleRegistration);
        }
    });
})();
