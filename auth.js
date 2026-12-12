import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithRedirect, getRedirectResult } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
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

// Глобальные функции
window.registerUser = (email, password) => createUserWithEmailAndPassword(auth, email, password);
window.loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);
window.logoutUser = () => signOut(auth);

// ИСПРАВЛЕННЫЙ ВХОД ЧЕРЕЗ GOOGLE (Через редирект, а не всплывающее окно)
window.loginGoogle = () => {
  const provider = new GoogleAuthProvider();
  return signInWithRedirect(auth, provider);
};

// Обработка возврата после редиректа
getRedirectResult(auth)
  .then((result) => {
    if (result?.user) {
      console.log("Вход через Google успешен:", result.user.email);
    }
  })
  .catch((error) => {
    console.error("Ошибка при входе через Google:", error);
  });

window.checkAuth = (callback) => onAuthStateChanged(auth, callback);

// --- ЛАЙКИ ---
window.saveLike = async (userId, wallpaperId, isLiked) => {
  const likeRef = ref(db, 'likes/' + userId + '/' + wallpaperId);
  await set(likeRef, isLiked);
};

window.getUserLikes = async (userId) => {
  const dbRef = ref(db);
  const snapshot = await get(child(dbRef, 'likes/' + userId));
  if (snapshot.exists()) {
    return snapshot.val();
  }
  return {};
};

// --- СКАЧИВАНИЯ (Счетчики) ---
window.incrementDownload = async (wallpaperId) => {
  try {
    const downloadRef = ref(db, 'downloads/' + wallpaperId);
    const snapshot = await get(downloadRef);
    const currentCount = snapshot.exists() ? snapshot.val() : 0;
    await set(downloadRef, currentCount + 1);
  } catch (e) {
    console.error('Ошибка при обновлении счетчика:', e);
  }
};

window.getAllDownloads = async () => {
  try {
    const dbRef = ref(db);
    const snapshot = await get(child(dbRef, 'downloads'));
    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (e) {
    console.error('Ошибка при получении счетчиков:', e);
    return {};
  }
};

// --- СИНХРОНИЗАЦИЯ НАСТРОЕК ---
window.saveSettings = async (userId, settings) => {
  try {
    const settingsRef = ref(db, 'settings/' + userId);
    await set(settingsRef, settings);
  } catch (e) {
    console.error('Ошибка сохранения настроек:', e);
  }
};

window.loadSettings = async (userId) => {
  try {
    const dbRef = ref(db);
    const snapshot = await get(child(dbRef, 'settings/' + userId));
    if (snapshot.exists()) {
      return snapshot.val();
    }
    return null;
  } catch (e) {
    console.error('Ошибка загрузки настроек:', e);
    return null;
  }
};