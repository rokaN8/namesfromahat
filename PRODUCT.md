# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Participants (primary):** work colleagues taking part in a name draw that one of them organizes. They visit briefly: once to register, then again after the draw to see who they got.
- **Admin:** the colleague who runs the event. They share the site link and registration code, open or close registration, run the draw, and help anyone who forgot their password. The admin can also be a participant.

## Product Purpose

People register with a name and password, the admin runs a random draw, and each person can see only who they drew. Success means everyone registers, everyone can log in after the draw, and no pairing leaks.

## Positioning

The person running the draw isn't shown the pairings and can't read other people's assignments. Each match is encrypted so that only that person's password can unlock it. Joining needs no email address.

## Operating Context

1. The admin shares the site link and registration code outside the app.
2. Each participant registers with the code, their name and a password.
3. The admin runs the draw, which closes registration.
4. The admin tells everyone, outside the app, to log in and see their match. The app sends no notifications.

If someone forgets their password, the admin uses their participant ID to delete their records in the Firebase Console, and the person registers again. If names were already drawn, everyone is redrawn.

Firebase setup, granting admin rights and clearing data for a new event also happen in the Firebase Console. See QUICKSTART.md.

## Capabilities and Constraints

- The name is the login. Never ask for an email address or a separate username.
- The admin must not be able to see pairings. Do not add a recovery copy.
- Passwords have at least 12 characters and cannot be reset.
- The session lives in memory only, so refreshing the page logs the user out.
- The draw needs at least 3 participants, and nobody can draw themselves. It is one-way: the person you draw did not necessarily draw you.
- The participant list shown to participants keeps names masked. This affects display only: full names are still in the data sent to the browser, so do not describe masking as a security feature.
- The admin needs access to participant IDs for the forgotten-password process.
- `firestore.rules` is the security boundary. Browser checks are only for convenience.
- Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

**Terminology:** people *draw* someone. Use "who you drew", "You drew", "My Draw" and "Draw Names" in the interface, not "assignment", "pairing" or "match". The code and Firestore still use "assignment".

## Brand Commitments

- The name is "Names from a Hat".
- Wording stays neutral about the occasion: no holiday or gift wording on participant screens.
- The owner wants a warm and playful tone, with the hat and paper name slips carried through the whole site and a warmer palette.

## Evidence on Hand

- Live site: https://rokan8.github.io/namesfromahat/
- Process illustration: inline SVG in the About view of `index.html`
- Security explanation and known limitations: `README.md`
- There are no testimonials, usage figures or customer names. Do not invent any.

## Product Principles

1. **Secrecy comes first.** No convenience feature may expose a pairing, including to the admin.
2. **Ask for as little as possible.** A code, a name and a password are enough to join.
3. **Make returning easy.** Everyone has to come back and log in, so that path matters as much as registering.
4. **State consequences plainly.** Say what cannot be undone before it happens, especially forgotten passwords and redraws.
5. **Do not overclaim.** Security wording must match the limits described in the README.
