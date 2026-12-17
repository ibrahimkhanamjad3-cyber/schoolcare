const SchoolAuth = {
  // Memory-only sessions: no saved session after a reload, even when opened as a file.
  async prepare() {
    await schoolFirebase.auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
  },
  signIn(email, password) { return schoolFirebase.auth.signInWithEmailAndPassword(email, password); },
  signOut() { return schoolFirebase.auth.signOut(); },
  watch(callback) { return schoolFirebase.auth.onAuthStateChanged(callback); },
  async profile(uid) {
    const snap = await schoolFirebase.db.collection('users').doc(uid).get({ source: 'server' });
    if (!snap.exists || !['staff', 'admin'].includes(snap.data().role)) {
      throw new Error('This account has no authorized school role. Contact the project owner.');
    }
    return { uid, role: snap.data().role, name: snap.data().name };
  }
};
