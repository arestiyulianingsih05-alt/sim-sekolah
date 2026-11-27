// Penghubung antara aplikasi (app.js) dan Firebase (login + Firestore).
import {initializeApp, deleteApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";
const $ = s => document.querySelector(s);
const msg = t => { $('#lmsg').textContent = t; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('ISI')) {
  msg('Konfigurasi Firebase belum diisi. Lihat PANDUAN.md langkah 4.');
  throw new Error('firebase-config belum diisi');
}
const app = initializeApp(firebaseConfig);
const auth = A.getAuth(app);
const fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
const authMsg = x => ({
  'auth/invalid-credential': 'Email atau kata sandi salah', 'auth/wrong-password': 'Email atau kata sandi salah',
  'auth/user-not-found': 'Email atau kata sandi salah', 'auth/invalid-email': 'Format email tidak valid',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  'auth/network-request-failed': 'Tidak ada koneksi internet'
}[x.code] || ('Gagal: ' + (x.code || x.message)));
/* ---- lapisan kompatibilitas: db / user / downloads ---- */
const docSnap = d => ({ id: d.id, data: () => d.data() });
function mkQuery(q, isCol, path) {
  const o = {
    orderBy: (f, d) => mkQuery(F.query(q, F.orderBy(f, d || 'asc'))),
    limit: n => mkQuery(F.query(q, F.limit(n))),
    get: async () => ({ docs: (await F.getDocs(q)).docs.map(docSnap) }),
    onSnapshot: (cb, er) => F.onSnapshot(q, s => cb({ docs: s.docs.map(docSnap) }), er)
  };
  if (isCol) o.add = d => F.addDoc(q, d);
  return o;
}
async function lease(ref, opt) {
  try {
    return await F.runTransaction(fs, async t => {
      const s = await t.get(ref), now = Date.now(), v = s.exists() ? s.data() : {};
      if ((v.exp || 0) > now && v.holder !== opt.holder) return { acquired: false };
      t.set(ref, { holder: opt.holder, exp: now + (opt.ttlMs || 30000) }, { merge: true });
      return { acquired: true };
    });
  } catch (e) { return { acquired: false }; }
}
const dbA = {
  collection: n => mkQuery(F.collection(fs, n), true),
  doc: p => {
    const r = F.doc(fs, ...p.split('/'));
    return {
      set: d => F.setDoc(r, d), update: d => F.updateDoc(r, d), delete: () => F.deleteDoc(r),
      get: async () => { const s = await F.getDoc(r); return { exists: s.exists(), data: () => s.data() }; },
      onSnapshot: (cb, er) => F.onSnapshot(r, s => cb({ exists: s.exists(), data: () => s.data() }), er),
      acquire: o => lease(r, o)
    };
  }
};
const dlA = { save: async ({ filename, data }) => {
  const u = URL.createObjectURL(data), a = document.createElement('a');
  a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
} };
window.__logout = async () => { await A.signOut(auth); location.reload(); };
window.__resetPw = email => A.sendPasswordResetEmail(auth, email);
window.__createAccount = async (email, pw) => {
  const sec = initializeApp(firebaseConfig, 'sec' + Date.now());
  try {
    const c = await A.createUserWithEmailAndPassword(A.getAuth(sec), email, pw);
    await A.signOut(A.getAuth(sec));
    return c.user.uid;
  } catch (x) {
    throw new Error(x.code === 'auth/email-already-in-use' ? 'Email sudah terdaftar' : x.code === 'auth/weak-password' ? 'Kata sandi terlalu lemah' : x.code === 'auth/invalid-email' ? 'Format email tidak valid' : (x.message || x));
  } finally { try { await deleteApp(sec); } catch (e) {} }
};
let booted = false;
function boot(u, me) {
  if (booted) return; booted = true;
  const adm = me.role === 'admin';
  window.__me = { uid: u.uid, email: u.email, nama: me.nama || '', role: me.role };
  const userA = { id: async () => u.uid, canEdit: async () => adm, isOwner: async () => adm, me: async () => ({ name: me.nama || (u.email || '').split('@')[0] }) };
  window.claude = { use: async n => ({ user: userA, db: dbA, downloads: dlA })[n] };
  $('#login').style.display = 'none';
  document.body.classList.add('in');
  const s = document.createElement('script'); s.src = 'app.js?v=3'; document.body.appendChild(s);
}
A.onAuthStateChanged(auth, async u => {
  if (!u) { document.body.classList.remove('in'); $('#login').style.display = 'flex'; return; }
  try {
    const s = await F.getDoc(F.doc(fs, 'users', u.uid));
    if (!s.exists()) { msg('Akun belum didaftarkan oleh admin sekolah.'); await A.signOut(auth); return; }
    boot(u, s.data());
  } catch (e) { msg('Gagal memuat akun: ' + (e.code || e.message)); }
});
$('#lf').onsubmit = async e => {
  e.preventDefault(); msg('Memproses…');
  try { await A.signInWithEmailAndPassword(auth, $('#le').value.trim(), $('#lp').value); msg(''); } catch (x) { msg(authMsg(x)); }
};
$('#lforgot').onclick = async () => {
  const em = $('#le').value.trim(); if (!em) return msg('Isi email dahulu, lalu klik "Lupa kata sandi".');
  try { await A.sendPasswordResetEmail(auth, em); msg('Tautan ganti kata sandi dikirim ke email Anda.'); } catch (x) { msg(authMsg(x)); }
};
