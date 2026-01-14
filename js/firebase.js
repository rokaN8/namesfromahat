// Firebase/Firestore Module
// Handles all backend operations with Firestore

const FirebaseModule = (function() {
    'use strict';

    let db = null;

    /**
     * Initialize Firebase and Firestore
     */
    function initialize() {
        try {
            // Check if firebaseConfig is defined
            if (typeof firebaseConfig === 'undefined') {
                throw new Error('Firebase configuration not found. Please create firebase-config.js');
            }

            // Initialize Firebase
            firebase.initializeApp(firebaseConfig);

            // Initialize Firestore
            db = firebase.firestore();

            console.log('Firebase initialized successfully');
        } catch (error) {
            console.error('Firebase initialization failed:', error);
            throw new Error('Failed to initialize Firebase: ' + error.message);
        }
    }

    /**
     * Create a new participant
     * @param {string} name - Participant name
     * @param {Object} publicKey - Public key in JWK format
     * @returns {Promise<string>} - Document ID
     */
    async function createParticipant(name, publicKey) {
        try {
            const participantData = {
                name: name,
                publicKey: publicKey,
                registeredAt: new Date().toISOString(),
                hasAssignment: false
            };

            const docRef = await db.collection('participants').add(participantData);
            console.log('Participant created with ID:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('Failed to create participant:', error);
            throw new Error('Failed to save registration: ' + error.message);
        }
    }

    /**
     * Get all participants
     * @returns {Promise<Array>} - Array of participant objects
     */
    async function getAllParticipants() {
        try {
            const snapshot = await db.collection('participants').get();
            const participants = [];

            snapshot.forEach(doc => {
                participants.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return participants;
        } catch (error) {
            console.error('Failed to fetch participants:', error);
            throw new Error('Failed to load participants: ' + error.message);
        }
    }

    /**
     * Get a participant by email (deprecated - no longer used)
     * @param {string} email - Participant email
     * @returns {Promise<Object|null>} - Participant object or null
     */
    async function getParticipantByEmail(email) {
        try {
            const snapshot = await db.collection('participants')
                .where('email', '==', email)
                .get();

            if (snapshot.empty) {
                return null;
            }

            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data()
            };
        } catch (error) {
            console.error('Failed to find participant:', error);
            throw new Error('Failed to find participant: ' + error.message);
        }
    }

    /**
     * Get a participant by ID
     * @param {string} participantId - Participant document ID
     * @returns {Promise<Object|null>} - Participant object or null
     */
    async function getParticipantById(participantId) {
        try {
            const doc = await db.collection('participants').doc(participantId).get();

            if (!doc.exists) {
                return null;
            }

            return {
                id: doc.id,
                ...doc.data()
            };
        } catch (error) {
            console.error('Failed to find participant:', error);
            throw new Error('Failed to find participant: ' + error.message);
        }
    }

    /**
     * Create an assignment
     * @param {string} participantId - Participant document ID
     * @param {string} encryptedData - Base64-encoded encrypted assignment
     * @returns {Promise<string>} - Assignment document ID
     */
    async function createAssignment(participantId, encryptedData) {
        try {
            const assignmentData = {
                participantId: participantId,
                encryptedAssignment: encryptedData,
                createdAt: new Date().toISOString()
            };

            const docRef = await db.collection('assignments').add(assignmentData);

            console.log('Assignment created with ID:', docRef.id);

    
            try {
                await db.collection('participants').doc(participantId).update({"hasAssignment": true});
                console.log('participant hasRegistration' + participantId + ' updated successfully');
            } catch (error) {
                console.error('Failed to update config:', error);
                throw new Error('Failed to update configuration: ' + error.message);
            }
    

            return docRef.id;
        } catch (error) {
            console.error('Failed to create assignment:', error);
            throw new Error('Failed to save assignment: ' + error.message);
        }
    }

    /**
     * Get assignment by participant ID
     * @param {string} participantId - Participant document ID
     * @returns {Promise<Object|null>} - Assignment object or null
     */
    async function getAssignmentByParticipantId(participantId) {
        try {
            const snapshot = await db.collection('assignments')
                .where('participantId', '==', participantId)
                .get();

            if (snapshot.empty) {
                return null;
            }

            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data()
            };
        } catch (error) {
            console.error('Failed to find assignment:', error);
            throw new Error('Failed to load assignment: ' + error.message);
        }
    }

    /**
     * Get config document
     * @returns {Promise<Object>} - Config object
     */
    async function getConfig() {
        try {
            const doc = await db.collection('config').doc('settings').get();

            if (!doc.exists) {
                // Return default config if not exists
                return {
                    adminPasswordHash: '',
                    assignmentsGenerated: false,
                    generatedAt: null
                };
            }

            return doc.data();
        } catch (error) {
            console.error('Failed to fetch config:', error);
            throw new Error('Failed to load configuration: ' + error.message);
        }
    }

    /**
     * Update config document
     * @param {Object} updates - Fields to update
     * @returns {Promise<void>}
     */
    async function updateConfig(updates) {
        try {
            await db.collection('config').doc('settings').set(updates, { merge: true });
            console.log('Config updated successfully');
        } catch (error) {
            console.error('Failed to update config:', error);
            throw new Error('Failed to update configuration: ' + error.message);
        }
    }

    /**
     * Check if config document exists and has admin password
     * @returns {Promise<boolean>}
     */
    async function checkConfigExists() {
        try {
            const doc = await db.collection('config').doc('settings').get();
            return doc.exists && doc.data().adminPasswordHash;
        } catch (error) {
            console.error('Failed to check config:', error);
            return false;
        }
    }

    /**
     * Check if any assignments have been generated
     * @returns {Promise<boolean>}
     */
    async function checkAssignmentsExist() {
        try {
            const snapshot = await db.collection('assignments').limit(1).get();
            return !snapshot.empty;
        } catch (error) {
            console.error('Failed to check assignments:', error);
            return false;
        }
    }

    /**
     * Delete all assignments (for resetting)
     * @returns {Promise<void>}
     */
    async function deleteAllAssignments() {
        try {
            const snapshot = await db.collection('assignments').get();
            const batch = db.batch();

            snapshot.forEach(doc => {
                batch.delete(doc.ref);
            });

            await batch.commit();

            // Reset all participants' hasAssignment flags
            const participants = await db.collection('participants').get();
            const participantBatch = db.batch();

            participants.forEach(doc => {
                participantBatch.update(doc.ref, { hasAssignment: false });
            });

            await participantBatch.commit();

            console.log('All assignments deleted successfully');
        } catch (error) {
            console.error('Failed to delete assignments:', error);
            throw new Error('Failed to reset assignments: ' + error.message);
        }
    }

    // Public API
    return {
        initialize,
        createParticipant,
        getAllParticipants,
        getParticipantByEmail,
        getParticipantById,
        createAssignment,
        getAssignmentByParticipantId,
        getConfig,
        updateConfig,
        checkConfigExists,
        checkAssignmentsExist,
        deleteAllAssignments
    };
})();
