# Names from a Hat - Secure Random Pairing Application

A web app for drawing names. People register with their name and a password, an admin runs the draw, and each person can see only their own match.

**Site**: https://rokan8.github.io/namesfromahat/

## Features

- **Simple registration**: registration code, name and password. No email address.
- **Encrypted assignments**: each match can only be decrypted with that person's password.
- **Admin can't peek**: the admin runs the draw but isn't shown the pairings and can't read other people's assignments.
- **Redraw**: if someone forgets their password, the admin can draw again for everyone.
- **No server to run**: plain HTML/CSS/JavaScript with Firebase Authentication and Firestore.

## Setup

See [QUICKSTART.md](QUICKSTART.md) for Firebase configuration, running an event, forgotten passwords and local testing.

## Project Structure

```
namesfromahat/
├── index.html             # Single-page application
├── firestore.rules        # Security rules: who can read and write what
├── firebase.json          # Rules path and local emulator ports
├── firebase-config.js     # Firebase web config
├── css/
├── js/
│   ├── app.js             # Routing and in-memory session
│   ├── crypto.js          # Key derivation and encryption
│   ├── firebase.js        # Accounts and Firestore operations
│   ├── registration.js    # Registration form
│   ├── view.js            # Login and own assignment
│   ├── participants.js    # Participants list
│   ├── admin.js           # Draw, redraw, open/close registration
│   └── utils.js           # UI helpers
└── tests/
    └── rules.test.mjs     # Security rules tests (local emulator)
```

## How the security works

1. **Password**: the browser stretches it with PBKDF2-SHA256 (600,000 iterations) and derives two independent values. One is the login secret sent to Firebase. The other is an encryption key that never leaves the browser.
2. **Registration**: the browser creates an RSA-2048 key pair. The public key is stored openly. The private key is encrypted (AES-GCM) with the password-derived key before it is stored.
3. **Draw**: the admin's browser shuffles the names and encrypts each match with the giver's public key.
4. **Viewing**: after login, the browser decrypts the private key and then the match. Keys stay in memory only, so refreshing the page logs you out.

Access is enforced on Firebase's servers by [firestore.rules](firestore.rules):

| Data | Who can read it |
|---|---|
| Names and public keys | Registered participants |
| Encrypted private key | Its owner |
| Encrypted assignment | Its owner |
| Registration code | Nobody through the app |

## Limitations

- **No password reset**: a forgotten password after the draw means a redraw for everyone.
- **The draw runs in the admin's browser**: pairings are briefly in its memory. The app never shows them, but an admin who deliberately modified the code could capture them.
- **Weak passwords**: someone with access to the Firebase project could try to guess passwords offline. Use a long, unique one.
- **Trust in the site**: whoever controls the hosted code could change it.

## Deployment

**GitHub Pages**: repository Settings > Pages > select the branch and root folder.

HTTPS is required (GitHub Pages provides it).

## License

This project is provided as-is for educational and personal use.
