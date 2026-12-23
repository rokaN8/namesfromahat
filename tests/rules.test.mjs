// Tests firestore.rules against the local emulator. No dependencies, never touches production.
// Run: npx firebase-tools@13 emulators:exec --only firestore --project demo-hat "node --test tests/rules.test.mjs"
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'Run this through the Firestore emulator (see the command above)');
const PROJECT = 'demo-hat';
const ROOT = `projects/${PROJECT}/databases/(default)/documents`;
const CODE = 'correct-code';

const b64 = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
function headers(uid) {
    if (!uid) return {};
    if (uid === 'owner') return { Authorization: 'Bearer owner' }; // bypasses rules
    const now = Math.floor(Date.now() / 1000);
    const token = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({
        sub: uid, user_id: uid, aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}`,
        iat: now, exp: now + 3600, auth_time: now, firebase: { sign_in_provider: 'password', identities: {} }
    })}.`;
    return { Authorization: `Bearer ${token}` };
}

function value(v) {
    if (v === null) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'object') return { mapValue: { fields: fields(v) } };
    return { stringValue: v };
}
const fields = obj => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, value(v)]));

const read = async (uid, path) =>
    (await fetch(`http://${HOST}/v1/${ROOT}/${path}`, { headers: headers(uid) })).status;
async function write(uid, docs) {
    const writes = Object.entries(docs).map(([path, data]) => data === null
        ? { delete: `${ROOT}/${path}` }
        : { update: { name: `${ROOT}/${path}`, fields: fields(data) } });
    const res = await fetch(`http://${HOST}/v1/${ROOT}:commit`, {
        method: 'POST', headers: headers(uid), body: JSON.stringify({ writes })
    });
    return res.status;
}

const participant = name => ({ name, publicKey: { kty: 'RSA' }, registeredAt: '2026-01-01T00:00:00Z' });
const key = (registrationCode = CODE) => ({ wrappedKey: 'x', iv: 'y', registrationCode });
const settings = (registrationOpen = true, assignmentsGenerated = false) =>
    ({ registrationOpen, assignmentsGenerated, generatedAt: null });
const assignment = { encryptedAssignment: 'cipher', createdAt: '2026-01-01T00:00:00Z' };
const registration = (uid, code) => ({ [`keys/${uid}`]: key(code), [`participants/${uid}`]: participant(uid) });

beforeEach(async () => {
    await fetch(`http://${HOST}/emulator/v1/${ROOT}`, { method: 'DELETE' });
    assert.equal(await write('owner', {
        'config/settings': settings(),
        'config/private': { registrationCode: CODE },
        'admins/boss': { admin: true },
        ...registration('boss'), ...registration('alice'),
        'assignments/boss': assignment, 'assignments/alice': assignment
    }), 200);
});

test('anonymous and unregistered users can read nothing', async () => {
    for (const uid of [null, 'stranger']) {
        for (const path of ['participants', 'participants/alice', 'keys', 'keys/alice', 'assignments',
            'assignments/alice', 'config/settings', 'config/private', 'admins', 'admins/boss']) {
            assert.equal(await read(uid, path), 403, `${uid} read ${path}`);
        }
    }
});

test('registration needs the right code, own uid and open registration', async () => {
    assert.equal(await write(null, registration('bob')), 403);
    assert.equal(await write('bob', registration('bob', 'wrong')), 403);
    assert.equal(await write('bob', { 'participants/bob': participant('bob') }), 403);
    assert.equal(await write('eve', registration('bob')), 403);
    await write('owner', { 'config/settings': settings(false) });
    assert.equal(await write('bob', registration('bob')), 403);
    await write('owner', { 'config/settings': settings(true) });
    assert.equal(await write('bob', registration('bob')), 200);
});

test('registration is refused when no code is configured', async () => {
    await write('owner', { 'config/private': null });
    assert.equal(await write('bob', registration('bob')), 403);
});

test('participants see the list and only their own secrets', async () => {
    for (const path of ['participants', 'config/settings', 'keys/alice', 'assignments/alice']) {
        assert.equal(await read('alice', path), 200, path);
    }
    for (const path of ['keys', 'keys/boss', 'assignments', 'assignments/boss', 'config/private', 'admins']) {
        assert.equal(await read('alice', path), 403, path);
    }
});

test('participants cannot change anything after registering', async () => {
    for (const docs of [
        { 'admins/alice': { admin: true } },
        { 'assignments/alice': assignment },
        { 'config/settings': settings(true, true) },
        { 'config/private': { registrationCode: 'mine' } },
        { 'participants/alice': participant('new name') },
        { 'participants/boss': participant('new name') },
        { 'keys/alice': key() },
        { 'participants/alice': null },
        { 'anything/else': { a: 'b' } }
    ]) {
        assert.equal(await write('alice', docs), 403, JSON.stringify(docs));
    }
});

test('admin cannot read other people\'s keys or assignments, or the code', async () => {
    for (const path of ['assignments', 'assignments/alice', 'keys', 'keys/alice', 'config/private']) {
        assert.equal(await read('boss', path), 403, path);
    }
    assert.equal(await read('boss', 'assignments/boss'), 200);
});

test('admin can draw, and redraw, for 100 people in one batch', async () => {
    const draw = { 'config/settings': settings(false, true) };
    for (let i = 0; i < 100; i++) draw[`assignments/user${i}`] = assignment;
    assert.equal(await write('boss', draw), 200);
    assert.equal(await write('boss', draw), 200);
    assert.equal(await write('alice', { 'assignments/user0': assignment }), 403);
    assert.notEqual(await write('alice', draw), 200); // the emulator answers 500 to huge denied batches
});
