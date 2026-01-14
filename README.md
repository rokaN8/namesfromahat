# Secret Santa - Secure Gift Exchange Application

A secure, no-authentication Secret Santa web application where participants can register, admins can randomly assign Secret Santa pairs, and users can view their assignments using end-to-end encryption with public/private key cryptography.

## Features

- **Secure Registration**: Participants register with name and email, automatically generating cryptographic keys
- **End-to-End Encryption**: All assignments encrypted with recipient's public key using RSA-OAEP 2048-bit
- **Admin Console**: Password-protected admin panel to generate random assignments
- **Private Key Access**: Only users with their private key can decrypt and view their assignment
- **No Backend Logic**: Pure client-side HTML/CSS/JavaScript with Firebase Firestore for data persistence
- **Zero Trust**: Even the admin cannot see who got whom without participants' private keys

## Technology Stack

- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **Cryptography**: Web Crypto API (RSA-OAEP with SHA-256)
- **Backend**: Firebase Firestore (free tier)
- **Deployment**: Firebase Hosting or GitHub Pages

## Project Structure

```
secretsanta/
├── index.html              # Main single-page application
├── css/
│   ├── main.css           # Core layout and styles
│   ├── components.css     # Component-specific styles
│   └── animations.css     # Loading states and animations
├── js/
│   ├── app.js            # Main controller and routing
│   ├── crypto.js         # Web Crypto API wrapper
│   ├── firebase.js       # Firestore operations
│   ├── registration.js   # Registration flow logic
│   ├── admin.js          # Admin console and assignment algorithm
│   ├── view.js           # View assignment logic
│   └── utils.js          # Validation and helper functions
├── firebase-config.js     # Firebase configuration (see setup below)
└── README.md             # This file
```

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or select an existing project
3. Enable **Firestore Database**:
   - Click "Firestore Database" in the left menu
   - Click "Create database"
   - Start in **production mode**
   - Choose a location close to your users

### 2. Configure Firestore Security Rules

In the Firebase Console, go to Firestore Database > Rules and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to create and read participants (for registration)
    match /participants/{document} {
      allow create: if true;
      allow read: if true;
      allow update, delete: if false;
    }

    // Allow reading assignments (users need to decrypt with their key)
    match /assignments/{document} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if false;
    }

    // Config is read-only for clients
    match /config/{document} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

Click "Publish" to save the rules.

### 3. Get Firebase Configuration

1. In Firebase Console, click the gear icon ⚙️ > Project settings
2. Scroll down to "Your apps" section
3. Click the Web icon `</>` to add a web app
4. Register your app with a nickname
5. Copy the `firebaseConfig` object

### 4. Configure the Application

1. Open `firebase-config.js`
2. Replace the placeholder values with your Firebase credentials:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

### 5. Set Up Admin Password

The admin password must be manually created in Firestore:

1. Open your browser's developer console (F12)
2. Paste and run this code with your desired password:

```javascript
const password = "YourSecureAdminPassword123!";
const encoder = new TextEncoder();
const data = encoder.encode(password);
crypto.subtle.digest('SHA-256', data).then(hashBuffer => {
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    console.log('Admin Password Hash:', hashHex);
});
```

3. Copy the resulting hash
4. In Firebase Console, go to Firestore Database
5. Click "Start collection"
6. Collection ID: `config`
7. Document ID: `settings`
8. Add fields:
   - Field: `adminPasswordHash`, Type: string, Value: (paste the hash)
   - Field: `assignmentsGenerated`, Type: boolean, Value: false
   - Field: `generatedAt`, Type: null
9. Click "Save"

### 6. Local Development

Simply open `index.html` in a modern web browser. The application will work on `http://localhost` or when opening the file directly.

**Note**: Web Crypto API requires HTTPS in production, but works on localhost for development.

### 7. Deployment

#### Option A: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize hosting
firebase init hosting
# Select your project
# Set public directory: . (current directory)
# Configure as single-page app: Yes
# Set up automatic builds: No

# Deploy
firebase deploy --only hosting
```

Your app will be live at `https://your-project-id.web.app`

#### Option B: GitHub Pages

1. Push your code to GitHub
2. Go to repository Settings > Pages
3. Select branch and root folder
4. Save

Your app will be live at `https://username.github.io/secretsanta`

**Important**: GitHub Pages uses HTTPS automatically, which is required for Web Crypto API.

## Usage Guide

### For Participants

#### Registration

1. Visit the application URL
2. Enter your name and email
3. Click "Register"
4. **CRITICAL**: Download or copy your private key - you cannot recover it later!
5. Save the private key file in a safe location

#### Viewing Your Assignment

1. Navigate to "View Assignment"
2. Enter your email address
3. Upload your private key file OR paste the private key JSON
4. Click "View My Assignment"
5. Your Secret Santa target will be displayed (name and email)

### For Admins

#### Generating Assignments

1. Navigate to "Admin" section
2. Enter the admin password
3. View the list of registered participants
4. Click "Generate Assignments"
5. Confirm the action
6. Assignments will be randomly generated and encrypted
7. Notify participants that assignments are ready

**Note**: Once generated, assignments cannot be regenerated or viewed by the admin.

## Security Features

### Cryptographic Security

- **RSA-OAEP 2048-bit** encryption with SHA-256 hash
- Keys generated client-side using Web Crypto API
- Private keys never transmitted or stored on server
- Assignments encrypted before storage
- Admin cannot decrypt assignments without private keys

### Admin Security

- Admin password hashed with SHA-256 before storage
- Rate limiting: 5 failed attempts = 15 minute lockout
- Password verification happens client-side (suitable for trusted groups)

### Data Security

- Firestore security rules prevent unauthorized modifications
- HTTPS required for Web Crypto API (enforced in production)
- No authentication system = no password storage or vulnerabilities

## Browser Compatibility

- **Chrome** 60+ ✓
- **Firefox** 57+ ✓
- **Safari** 11+ ✓
- **Edge** 79+ ✓

Requires HTTPS (except localhost for development).

## Troubleshooting

### "Web Crypto API is not available"
- Ensure you're using HTTPS (or localhost for development)
- Update to a modern browser version

### "Firebase configuration not found"
- Ensure `firebase-config.js` exists and is properly configured
- Check browser console for specific errors

### "Admin password not configured"
- Follow step 5 in Setup Instructions to create the config document

### "Assignments have not been generated yet"
- Admin must generate assignments first
- Check admin console to verify generation status

### "Wrong private key or corrupted data"
- Ensure you're using the correct private key for your email
- Verify the private key JSON is complete and valid

### Participants can't register
- Check Firestore security rules are properly configured
- Verify Firebase project is active and not over quota

## Data Management

### Resetting for Next Year

To clear all data for a new Secret Santa event:

1. In Firebase Console, go to Firestore Database
2. Delete the `assignments` collection
3. Delete the `participants` collection
4. Update `config/settings`:
   - Set `assignmentsGenerated` to `false`
   - Set `generatedAt` to `null`
5. Keep the `adminPasswordHash` unless you want to change it

### Backup Data

Export Firestore data regularly:
1. Firebase Console > Firestore Database
2. Click "⋮" menu > Export data
3. Follow the export wizard

## Limitations

- **Client-side security**: Admin password verification happens in JavaScript (attackers could modify code)
  - Mitigation: Suitable for trusted groups; upgrade to Firebase Auth + Cloud Functions for production
- **No email verification**: Anyone can register with any email
  - Mitigation: Keep registration window limited and monitor participant list
- **No private key recovery**: Lost keys cannot be recovered
  - Mitigation: Clear warnings during registration; consider allowing re-generation by admin

## Future Enhancements

Potential features for future versions:

- Email notifications when assignments are ready (Firebase Cloud Functions)
- Wishlist feature (encrypted with participant's own key)
- Multiple Secret Santa groups support
- QR code generation for mobile private key storage
- Audit log (when assignments viewed, without revealing who/what)
- Budget limit settings
- Event countdown timer

## License

This project is provided as-is for educational and personal use.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review browser console for error messages
3. Verify Firebase configuration and security rules

## Credits

Built with:
- [Firebase](https://firebase.google.com/) - Backend and hosting
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) - Cryptography

---

**Remember**: Private keys are the only way to view assignments. Always save them securely!
