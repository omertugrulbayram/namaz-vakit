import bcrypt from "bcryptjs";

// Node runtime'da çalışır (edge değil). bcryptjs saf JS — Vercel'de native derleme gerektirmez.
export const hashPassword = (plain) => bcrypt.hash(plain, 10);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);
