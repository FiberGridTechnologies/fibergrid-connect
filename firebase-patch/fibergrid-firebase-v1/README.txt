FiberGrid Connect Firebase V1 integration patch

Files:
- src/firebase.ts: Firebase Web SDK initialization using the configuration supplied by the project owner.
- src/FirebaseShell.tsx: email/password registration/login, user profile creation, direct text chat.
- src/firebase-shell.css: styles for auth and chat overlay.
- src/main.tsx: app entry now wraps the existing App component in FirebaseShell.
- firestore.rules: baseline Firestore rules for profiles and member-only direct chats.

Important:
1. Add firebase to dependencies: npm install firebase
2. Deploy firestore.rules in Firebase Console > Firestore Database > Rules > Publish.
3. Replace src/main.tsx with this patch's main.tsx and add the other src files.
4. Keep the existing src/App.tsx and src/style.css unchanged.
5. Rebuild the Android APK using the repository's existing GitHub Actions workflow.

Scope: V1 implements email/password auth, profiles, and one-to-one text chat. It does not yet implement group chat, attachments, push notifications, audio/video calls, or call signaling. Firebase Storage is not used.

Security notes: Users collection is readable to authenticated users so the app can find a chat partner by exact registered email. Do not store private personal details in public profile documents. Firestore rules must be published before app testing.
