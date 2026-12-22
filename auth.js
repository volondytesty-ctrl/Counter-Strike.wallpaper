import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, get, child } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA6XluaAfSDMBYWu4n8DEApxxVClU8rZhQ",
  authDomain: "oboi-top.firebaseapp.com",
  databaseURL: "https://oboi-top-default-rtdb.firebaseio.com",
  projectId: "oboi-top",
  storageBucket: "oboi-top.firebasestorage.app",
  messagingSenderId: "552402951555",
  appId: "1:552402951555:web:daf010692a6bb18592eab6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// --- АВТОРИЗАЦИЯ ПО EMAIL ---
window.registerUser = (email, password) => createUserWithEmailAndPassword(auth, email, password);
window.loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);
window.logoutUser = () => signOut(auth);

// --- ВХОД ЧЕРЕЗ GOOGLE (через Firebase popup) ---
window.loginGoogle = async () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (e) {
    console.error('Google login error:', e);
    throw e;
  }
};

window.checkAuth = (callback) => onAuthStateChanged(auth, callback);

// --- ЛАЙКИ ---
window.saveLike = async (userId, wallpaperId, isLiked) => {
  const likeRef = ref(db, 'likes/' + userId + '/' + wallpaperId);
  await set(likeRef, isLiked);
};

window.getUserLikes = async (userId) => {
  const dbRef = ref(db);
  const snapshot = await get(child(dbRef, 'likes/' + userId));
  return snapshot.exists() ? snapshot.val() : {};
};

// --- СКАЧИВАНИЯ ---
window.incrementDownload = async (wallpaperId) => {
  try {
    const downloadRef = ref(db, 'downloads/' + wallpaperId);
    const snapshot = await get(downloadRef);
    await set(downloadRef, (snapshot.exists() ? snapshot.val() : 0) + 1);
  } catch (e) {
    console.error(e);
  }
};

window.getAllDownloads = async () => {
  try {
    const snapshot = await get(child(ref(db), 'downloads'));
    return snapshot.exists() ? snapshot.val() : {};
  } catch (e) {
    return {};
  }
};

// --- НАСТРОЙКИ ---
window.saveSettings = async (userId, settings) => {
  try {
    await set(ref(db, 'settings/' + userId), settings);
  } catch (e) {
    console.error(e);
  }
};

window.loadSettings = async (userId) => {
  try {
    const snapshot = await get(child(ref(db), 'settings/' + userId));
    return snapshot.exists() ? snapshot.val() : null;
  } catch (e) {
    return null;
  }
};