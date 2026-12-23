// Cryptography Module - Web Crypto API Wrapper
// Password key derivation, private key wrapping and RSA-OAEP assignment encryption

const CryptoModule = (function() {
    'use strict';

    const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
    const PBKDF2_ITERATIONS = 600000;
    const encoder = new TextEncoder();

    function checkCryptoSupport() {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Web Crypto API is not available. Please use HTTPS or a modern browser.');
        }
    }

    /**
     * Canonical form of a name, so capitals and spacing don't matter at login
     */
    function normalizeName(name) {
        return name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
    }

    /**
     * Derive everything needed to log in from a name and password.
     * loginSecret is sent to Firebase; encryptionKey never leaves the browser.
     * HKDF makes them independent: knowing one doesn't reveal the other.
     * @returns {Promise<{loginId: string, loginSecret: string, encryptionKey: CryptoKey}>}
     */
    async function deriveCredentials(name, password, projectId) {
        checkCryptoSupport();
        const subtle = window.crypto.subtle;
        const normalized = normalizeName(name);

        const nameHash = await subtle.digest('SHA-256', encoder.encode(normalized));
        const passwordKey = await subtle.importKey(
            'raw', encoder.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
        const master = await subtle.deriveBits({
            name: 'PBKDF2',
            hash: 'SHA-256',
            salt: encoder.encode(`namesfromhat:${projectId}:${normalized}`),
            iterations: PBKDF2_ITERATIONS
        }, passwordKey, 256);

        const masterKey = await subtle.importKey('raw', master, 'HKDF', false, ['deriveBits', 'deriveKey']);
        const hkdf = info => ({
            name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: encoder.encode(info)
        });

        return {
            loginId: toHex(nameHash).slice(0, 32),
            loginSecret: toHex(await subtle.deriveBits(hkdf('login'), masterKey, 256)),
            encryptionKey: await subtle.deriveKey(
                hkdf('encryption'), masterKey, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey'])
        };
    }

    /**
     * Generate an RSA-OAEP key pair
     * @returns {Promise<{publicKey: Object, privateKey: CryptoKey}>} - Public key as JWK
     */
    async function generateKeyPair() {
        checkCryptoSupport();
        const pair = await window.crypto.subtle.generateKey({
            ...RSA,
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]) // 65537
        }, true, ['encrypt', 'decrypt']);

        return {
            publicKey: await window.crypto.subtle.exportKey('jwk', pair.publicKey),
            privateKey: pair.privateKey
        };
    }

    /**
     * Encrypt a private key with the password-derived key
     * @returns {Promise<{wrappedKey: string, iv: string}>} - Base64 values, safe to store
     */
    async function wrapPrivateKey(privateKey, encryptionKey) {
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const wrapped = await window.crypto.subtle.wrapKey(
            'pkcs8', privateKey, encryptionKey, { name: 'AES-GCM', iv });
        return { wrappedKey: arrayBufferToBase64(wrapped), iv: arrayBufferToBase64(iv) };
    }

    /**
     * Decrypt a stored private key. The result can't be exported from the browser.
     * @returns {Promise<CryptoKey>}
     */
    function unwrapPrivateKey({ wrappedKey, iv }, encryptionKey) {
        return window.crypto.subtle.unwrapKey(
            'pkcs8', base64ToArrayBuffer(wrappedKey), encryptionKey,
            { name: 'AES-GCM', iv: base64ToArrayBuffer(iv) },
            RSA, false, ['decrypt']);
    }

    /**
     * Encrypt assignment data with a public key.
     * RSA-2048 OAEP fits at most 190 bytes, so keep the data small.
     * @returns {Promise<string>} - Base64-encoded ciphertext
     */
    async function encryptAssignment(publicKeyJwk, assignmentData) {
        const publicKey = await window.crypto.subtle.importKey('jwk', publicKeyJwk, RSA, false, ['encrypt']);
        const encrypted = await window.crypto.subtle.encrypt(
            { name: 'RSA-OAEP' }, publicKey, encoder.encode(JSON.stringify(assignmentData)));
        return arrayBufferToBase64(encrypted);
    }

    /**
     * Decrypt assignment data with a private key
     * @returns {Promise<Object>} - Decrypted assignment data
     */
    async function decryptAssignment(privateKey, base64Encrypted) {
        const decrypted = await window.crypto.subtle.decrypt(
            { name: 'RSA-OAEP' }, privateKey, base64ToArrayBuffer(base64Encrypted));
        return JSON.parse(new TextDecoder().decode(decrypted));
    }

    /**
     * Unbiased cryptographically random integer from 0 to max - 1
     */
    function randomInt(max) {
        const limit = Math.floor(2 ** 32 / max) * max;
        const value = new Uint32Array(1);
        do {
            window.crypto.getRandomValues(value);
        } while (value[0] >= limit);
        return value[0] % max;
    }

    function toHex(buffer) {
        return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
    }

    function arrayBufferToBase64(buffer) {
        return window.btoa(String.fromCharCode(...new Uint8Array(buffer)));
    }

    function base64ToArrayBuffer(base64) {
        return Uint8Array.from(window.atob(base64), c => c.charCodeAt(0)).buffer;
    }

    // Public API
    return {
        checkCryptoSupport,
        deriveCredentials,
        generateKeyPair,
        wrapPrivateKey,
        unwrapPrivateKey,
        encryptAssignment,
        decryptAssignment,
        randomInt
    };
})();
