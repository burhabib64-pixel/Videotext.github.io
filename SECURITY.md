# Security Policy

StreamHarbor is an open-source client-side React + Vite application powered by Firebase Firestore and Firebase Authentication.

- **No password collection**: Authentication is delegated exclusively to official Google / Facebook OAuth popups via Firebase (`melodic-foundry-tdpgw.firebaseapp.com`) and Telegram's official login widget (`telegram.org`).
- **No private server secrets in client code**: No Telegram Bot Tokens or OAuth client secrets are committed to this repository.
- **Strict URL sanitization**: All user-submitted App Store URLs require `https://` and block `javascript:`, `data:`, and `vbscript:` URIs.
- **Firestore Rules**: Data writes require verified authentication and strict schema validation in `firestore.rules`.
