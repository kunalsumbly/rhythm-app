// src/storage.js
const ok = (key, value) => ({ key, value });
window.storage = {
  async get(key) {
    const v = localStorage.getItem(key);
    return v === null ? null : ok(key, v);
  },
  async set(key, value) { localStorage.setItem(key, value); return ok(key, value); },
  async delete(key) { localStorage.removeItem(key); return { key, deleted: true }; },
  async list(prefix = '') {
    return { keys: Object.keys(localStorage).filter((k) => k.startsWith(prefix)), prefix };
  },
};
