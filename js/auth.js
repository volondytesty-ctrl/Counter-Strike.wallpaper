import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, get, child } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = { /* твои ключи */ };
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

window.registerUser = (e, p) => createUserWithEmailAndPassword(auth, e, p);
window.loginUser = (e, p) => signInWithEmailAndPassword(auth, e, p);
window.logoutUser = () => signOut(auth);
window.loginGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
window.checkAuth = (cb) => onAuthStateChanged(auth, cb);

window.saveLike = async (uid, id, liked) => await set(ref(db, `likes/${uid}/${id}`), liked);
window.getUserLikes = async (uid) => {
  const snap = await get(child(ref(db), `likes/${uid}`));
  return snap.exists() ? snap.val() : {};
};
window.saveSettings = async (uid, settings) => await set(ref(db, `settings/${uid}`), settings);
window.loadSettings = async (uid) => {
  const snap = await get(child(ref(db), `settings/${uid}`));
  return snap.exists() ? snap.val() : null;
};
window.incrementDownload = async (id) => {
  const dRef = ref(db, `downloads/${id}`);
  const snap = await get(dRef);
  await set(dRef, (snap.exists() ? snap.val() : 0) + 1);
};
window.getAllDownloads = async () => {
  const snap = await get(child(ref(db), 'downloads'));
  return snap.exists() ? snap.val() : {};
};