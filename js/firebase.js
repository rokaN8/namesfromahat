// Firebase Module
// Handles accounts (Firebase Auth) and storage (Firestore).
// Access control is enforced by firestore.rules, not by this code.

const FirebaseModule = (function() {
    'use strict';

    let db = null;
    let auth = null;
    let persistenceReady = null;

    function initialize() {
        if (typeof firebaseConfig === 'undefined') {
            throw new Error('Firebase configuration not found. Please create firebase-config.js');
        }

        firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();

        // Local testing only: http://localhost:8000/?emulator
        const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        if (isLocal && new URLSearchParams(window.location.search).has('emulator')) {
            auth.useEmulator('http://127.0.0.1:9099');
            db.useEmulator('127.0.0.1', 8080);
        }

        // The decryption key only lives in memory, so the login does too
        persistenceReady = auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
    }

    function deriveCredentials(name, password) {
        return CryptoModule.deriveCredentials(name, password, firebaseConfig.projectId);
    }

    // Firebase requires an email-shaped ID. This one is generated and never receives mail.
    function toEmail(loginId) {
        return `${loginId}@${firebaseConfig.authDomain}`;
    }

    function friendlyError(error) {
        const messages = {
            'auth/invalid-credential': 'Wrong name or password.',
            'auth/invalid-login-credentials': 'Wrong name or password.',
            'auth/user-not-found': 'Wrong name or password.',
            'auth/wrong-password': 'Wrong name or password.',
            'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
            'auth/network-request-failed': 'Could not connect. Please check your internet connection.',
            'auth/operation-not-allowed': 'Login is not set up yet. Ask the admin to enable Email/Password sign-in in Firebase.',
            'unavailable': 'Could not connect. Please check your internet connection.',
            'permission-denied': 'Access was refused. Sign out, log in again, and ask the admin if it keeps happening.'
        };
        if (messages[error.code]) return new Error(messages[error.code]);
        // Our own errors have no code. Don't show Firebase or browser internals.
        return error.code || error instanceof DOMException
            ? new Error('Something went wrong. Please try again, and tell the admin if it keeps happening.')
            : error;
    }

    // An error the registration form can show under the right field
    function fieldError(field, message) {
        return Object.assign(new Error(message), { field });
    }

    /**
     * Create an account and save the registration
     * @returns {Promise<{uid: string, privateKey: CryptoKey, isAdmin: boolean}>}
     */
    async function register(name, password, registrationCode) {
        const credentials = await deriveCredentials(name, password);
        const email = toEmail(credentials.loginId);
        await persistenceReady;

        let user;
        try {
            user = (await auth.createUserWithEmailAndPassword(email, credentials.loginSecret)).user;
        } catch (error) {
            if (error.code !== 'auth/email-already-in-use') throw friendlyError(error);
            user = await resumeRegistration(email, credentials.loginSecret);
        }

        const keyPair = await CryptoModule.generateKeyPair();
        const wrapped = await CryptoModule.wrapPrivateKey(keyPair.privateKey, credentials.encryptionKey);

        const batch = db.batch();
        batch.set(db.collection('keys').doc(user.uid), { ...wrapped, registrationCode });
        batch.set(db.collection('participants').doc(user.uid), {
            name,
            publicKey: keyPair.publicKey,
            registeredAt: new Date().toISOString()
        });

        try {
            await batch.commit();
        } catch (error) {
            if (error.code === 'permission-denied') {
                // Nothing was saved, so free the name for another attempt
                await user.delete();
                throw fieldError('registration-code', 'This code is wrong, or registration has closed. Check it with the person who sent it.');
            }
            await auth.signOut();
            throw error;
        }

        return openSession(user.uid, credentials.encryptionKey);
    }

    /**
     * The name exists. Continue only if it's this person's own unfinished registration.
     */
    async function resumeRegistration(email, loginSecret) {
        const taken = fieldError('name', 'This name is already registered. If it\'s you, log in instead. Otherwise, add a surname or initial.');
        let user;
        try {
            user = (await auth.signInWithEmailAndPassword(email, loginSecret)).user;
        } catch (error) {
            const friendly = friendlyError(error);
            throw friendly.message === 'Wrong name or password.' ? taken : friendly;
        }

        if ((await db.collection('keys').doc(user.uid).get()).exists) {
            await auth.signOut();
            throw taken;
        }
        return user;
    }

    /**
     * Log in with name and password
     * @returns {Promise<{uid: string, privateKey: CryptoKey, isAdmin: boolean}>}
     */
    async function signIn(name, password) {
        const credentials = await deriveCredentials(name, password);
        await persistenceReady;
        let user;
        try {
            user = (await auth.signInWithEmailAndPassword(
                toEmail(credentials.loginId), credentials.loginSecret)).user;
        } catch (error) {
            throw friendlyError(error);
        }

        try {
            return await openSession(user.uid, credentials.encryptionKey);
        } catch (error) {
            await auth.signOut();
            throw error;
        }
    }

    async function openSession(uid, encryptionKey) {
        const [keyDoc, adminDoc] = await Promise.all([
            db.collection('keys').doc(uid).get(),
            db.collection('admins').doc(uid).get()
        ]);
        if (!keyDoc.exists) {
            throw new Error('Your registration was not completed. Please register again with the same name and password.');
        }
        return {
            uid,
            privateKey: await CryptoModule.unwrapPrivateKey(keyDoc.data(), encryptionKey),
            isAdmin: adminDoc.exists
        };
    }

    function signOut() {
        return auth.signOut();
    }

    /**
     * Get all participants, always from the server so a draw never uses stale data
     * @returns {Promise<Array>} - Array of participant objects
     */
    async function getAllParticipants() {
        const snapshot = await db.collection('participants').get({ source: 'server' });
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    /**
     * Get the logged-in user's own assignment (the rules block everyone else's)
     * @returns {Promise<Object|null>}
     */
    async function getAssignment(uid) {
        const doc = await db.collection('assignments').doc(uid).get({ source: 'server' });
        return doc.exists ? doc.data() : null;
    }

    async function getSettings() {
        const doc = await db.collection('config').doc('settings').get({ source: 'server' });
        if (!doc.exists) {
            throw new Error('config/settings is missing in Firestore. See QUICKSTART.md.');
        }
        return doc.data();
    }

    function setRegistrationOpen(isOpen) {
        return db.collection('config').doc('settings').update({ registrationOpen: isOpen });
    }

    /**
     * Save a complete draw. All or nothing; replaces any earlier draw.
     * ponytail: one batch holds 500 writes, so up to 499 participants
     * @param {Array<{giverId: string, encryptedAssignment: string}>} assignments
     */
    function saveDraw(assignments) {
        const createdAt = new Date().toISOString();
        const batch = db.batch();
        assignments.forEach(({ giverId, encryptedAssignment }) => {
            batch.set(db.collection('assignments').doc(giverId), { encryptedAssignment, createdAt });
        });
        batch.update(db.collection('config').doc('settings'), {
            assignmentsGenerated: true,
            generatedAt: createdAt
        });
        return batch.commit();
    }

    // Public API
    return {
        initialize,
        friendlyError,
        register,
        signIn,
        signOut,
        getAllParticipants,
        getAssignment,
        getSettings,
        setRegistrationOpen,
        saveDraw
    };
})();
