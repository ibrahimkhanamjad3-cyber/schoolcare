const SchoolDB = {
  async list(profile) {
    let query = schoolFirebase.db.collection('issues');
    if (profile.role === 'staff') query = query.where('ownerUid', '==', profile.uid);
    const snap = await query.limit(100).get({ source: 'server' });
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },
  async create(profile, values) {
    const stamp = firebase.firestore.FieldValue.serverTimestamp();
    return schoolFirebase.db.collection('issues').add({ ...values, ownerUid: profile.uid,
      status: 'Open', createdAt: stamp, updatedAt: stamp });
  },
  async advance(id, status) {
    const next = { 'Open': 'In progress', 'In progress': 'Resolved' }[status];
    if (!next) throw new Error('This issue is already resolved.');
    return schoolFirebase.db.collection('issues').doc(id).update({ status: next,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
  }
};
