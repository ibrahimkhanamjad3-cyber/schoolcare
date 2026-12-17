// Copy the six values from Firebase Console > Project settings > Your apps.
const firebaseConfig = {
  apiKey: "AIzaSyCWEdOsK7Dy7_WOAfTGrsN8V9ltEpcbAl4",
  authDomain: "schoolcare-518008.firebaseapp.com",
  projectId: "schoolcare-518008",
  storageBucket: "schoolcare-518008.firebasestorage.app",
  messagingSenderId: "1005425047837",
  appId: "1:1005425047837:web:04b4e80a41baa7e5e4c9f4"
};
window.schoolFirebase = { ready: false, error: "" };
try {
  if (!window.firebase) throw new Error("Firebase scripts could not load. Check your internet connection.");
  if (Object.values(firebaseConfig).some(value => !value || value.startsWith("PASTE_"))) {
    throw new Error("Setup required: enter your Firebase web configuration in js/firebase.js.");
  }
  firebase.initializeApp(firebaseConfig);
  window.schoolFirebase = { ready: true, auth: firebase.auth(), db: firebase.firestore() };
} catch (error) { window.schoolFirebase.error = error.message; }
