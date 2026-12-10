// Dipakai agar file pratinjau satu-halaman bisa menyisipkan gambar langsung.
export const asset = (path) => (typeof window !== "undefined" && window.__ASSETS__?.[path]) || path;
