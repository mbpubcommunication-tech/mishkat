// روابط الصور: ملفات عادية، أو مدمجة داخل ملف HTML واحد
const SINGLE = import.meta.env.VITE_SINGLE === '1';
let inl = {};
if (SINGLE) {
  const m = import.meta.glob('../public/bg/*.jpg', { query: '?inline', import: 'default', eager: true });
  for (const k in m) inl[k.split('/').pop()] = m[k];
}
export const bgUrl = (name) => (SINGLE ? inl[name] : `./bg/${name}`);
