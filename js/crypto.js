// Cryptography Module - Web Crypto API Wrapper
// Handles RSA-OAEP key generation, encryption, and decryption

const CryptoModule = (function() {
    'use strict';

    // Check if Web Crypto API is available
    function checkCryptoSupport() {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Web Crypto API is not available. Please use HTTPS or a modern browser.');
        }
    }

    /**
     * Generate an RSA-OAEP key pair
     * @returns {Promise<{publicKey: Object, privateKey: Object}>} - Public and private keys in JWK format
     */
    async function generateKeyPair() {
        checkCryptoSupport();

        try {
            // Generate RSA-OAEP key pair
            const keyPair = await window.crypto.subtle.generateKey(
                {
                    name: 'RSA-OAEP',
                    modulusLength: 2048,
                    publicExponent: new Uint8Array([1, 0, 1]), // 65537
                    hash: 'SHA-256'
                },
                true, // extractable
                ['encrypt', 'decrypt']
            );

            // Export public key to JWK format
            const publicKeyJwk = await window.crypto.subtle.exportKey(
                'jwk',
                keyPair.publicKey
            );

            // Export private key to JWK format
            const privateKeyJwk = await window.crypto.subtle.exportKey(
                'jwk',
                keyPair.privateKey
            );

            return {
                publicKey: publicKeyJwk,
                privateKey: privateKeyJwk
            };
        } catch (error) {
            console.error('Key generation failed:', error);
            throw new Error('Failed to generate cryptographic keys: ' + error.message);
        }
    }

    /**
     * Encrypt assignment data with a public key
     * @param {Object} publicKeyJwk - Public key in JWK format
     * @param {Object} assignmentData - Assignment data to encrypt
     * @returns {Promise<string>} - Base64-encoded ciphertext
     */
    async function encryptAssignment(publicKeyJwk, assignmentData) {
        checkCryptoSupport();

        try {
            // Import the public key
            const publicKey = await window.crypto.subtle.importKey(
                'jwk',
                publicKeyJwk,
                {
                    name: 'RSA-OAEP',
                    hash: 'SHA-256'
                },
                false,
                ['encrypt']
            );

            // Convert assignment data to JSON string, then to bytes
            const encoder = new TextEncoder();
            const data = encoder.encode(JSON.stringify(assignmentData));

            // Encrypt the data
            const encryptedData = await window.crypto.subtle.encrypt(
                { name: 'RSA-OAEP' },
                publicKey,
                data
            );

            // Convert to base64 for storage
            return arrayBufferToBase64(encryptedData);
        } catch (error) {
            console.error('Encryption failed:', error);
            throw new Error('Failed to encrypt assignment: ' + error.message);
        }
    }

    /**
     * Decrypt assignment data with a private key
     * @param {Object} privateKeyJwk - Private key in JWK format
     * @param {string} base64Encrypted - Base64-encoded ciphertext
     * @returns {Promise<Object>} - Decrypted assignment data
     */
    async function decryptAssignment(privateKeyJwk, base64Encrypted) {
        checkCryptoSupport();

        try {
            // Import the private key
            const privateKey = await window.crypto.subtle.importKey(
                'jwk',
                privateKeyJwk,
                {
                    name: 'RSA-OAEP',
                    hash: 'SHA-256'
                },
                false,
                ['decrypt']
            );

            // Convert base64 to ArrayBuffer
            const encryptedData = base64ToArrayBuffer(base64Encrypted);

            // Decrypt the data
            const decryptedData = await window.crypto.subtle.decrypt(
                { name: 'RSA-OAEP' },
                privateKey,
                encryptedData
            );

            // Convert bytes back to JSON object
            const decoder = new TextDecoder();
            const jsonString = decoder.decode(decryptedData);
            return JSON.parse(jsonString);
        } catch (error) {
            console.error('Decryption failed:', error);

            // Provide more specific error messages
            if (error.name === 'OperationError') {
                throw new Error('Wrong private key or corrupted data');
            } else if (error instanceof SyntaxError) {
                throw new Error('Decrypted data is not valid JSON');
            } else {
                throw new Error('Failed to decrypt assignment: ' + error.message);
            }
        }
    }

    /**
     * Hash a password with SHA-256
     * @param {string} password - Password to hash
     * @returns {Promise<string>} - Hex-encoded hash
     */
    async function hashPassword(password) {
        checkCryptoSupport();

        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(password);
            const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);

            // Convert to hex string
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

            return hashHex;
        } catch (error) {
            console.error('Password hashing failed:', error);
            throw new Error('Failed to hash password: ' + error.message);
        }
    }

    // Helper function: ArrayBuffer to Base64
    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }

    // Helper function: Base64 to ArrayBuffer
    function base64ToArrayBuffer(base64) {
        const binary = window.atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }

    // Public API
    return {
        generateKeyPair,
        encryptAssignment,
        decryptAssignment,
        hashPassword,
        checkCryptoSupport
    };
})();
