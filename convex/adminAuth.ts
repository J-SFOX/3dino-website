/**
 * Admin accounts (one per partner).
 * - Passwords: PBKDF2-SHA256, 100k iterations, random 16-byte salt.
 * - Sessions: a random 32-byte token kept in the browser; only its SHA-256 is stored here. 30 days.
 * - 5 wrong passwords in a row lock the account for 15 minutes.
 *
 * Create an account, or reset a password, from the terminal:
 *   npx convex run adminAuth:createUser '{"username":"owner","displayName":"Owner","password":"a-long-passphrase"}'
 */
import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { findSession, getAdmin, sha256Hex } from "./lib";

const ITERATIONS = 100_000;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FAILED = 5;
const LOCK_MS = 15 * 60 * 1000;

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (bytes: Uint8Array) => b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function pbkdf2(password: string, salt: BufferSource, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITERATIONS))}`;
}

async function verifyPassword(password: string, stored: string) {
  const [, iterations, salt, expected] = stored.split("$");
  const actual = b64(await pbkdf2(password, fromB64(salt), Number(iterations)));
  let diff = actual.length ^ expected.length; // length-independent comparison
  for (let i = 0; i < Math.min(actual.length, expected.length); i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

/** Terminal only: create an admin, or reset an existing admin's password (also unlocks it). */
export const createUser = internalMutation({
  args: { username: v.string(), displayName: v.string(), password: v.string() },
  handler: async (ctx, { username, displayName, password }) => {
    if (password.length < 10) throw new ConvexError("Mot de passe trop court (10 caractères minimum).");
    const name = username.trim().toLowerCase();
    const passwordHash = await hashPassword(password);
    const existing = await ctx.db.query("adminUsers").withIndex("by_username", (q) => q.eq("username", name)).unique();
    if (existing) {
      await ctx.db.patch(existing._id, { displayName, passwordHash, failedAttempts: 0, lockedUntil: undefined, disabled: false });
      return existing._id;
    }
    return ctx.db.insert("adminUsers", { username: name, displayName, passwordHash, failedAttempts: 0, disabled: false });
  },
});

export const signIn = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const user = await ctx.db
      .query("adminUsers")
      .withIndex("by_username", (q) => q.eq("username", username.trim().toLowerCase()))
      .unique();
    if (!user || user.disabled) return { ok: false as const, error: "Identifiant ou mot de passe incorrect." };
    if (user.lockedUntil && user.lockedUntil > Date.now()) {
      return { ok: false as const, error: "Compte bloqué 15 minutes après trop d'essais. Réessayez plus tard." };
    }
    if (!(await verifyPassword(password, user.passwordHash))) {
      const failed = user.failedAttempts + 1;
      const lock = failed >= MAX_FAILED;
      await ctx.db.patch(user._id, { failedAttempts: lock ? 0 : failed, lockedUntil: lock ? Date.now() + LOCK_MS : user.lockedUntil });
      // Thrown errors roll back the mutation in Convex, so the counter is returned instead of thrown.
      return { ok: false as const, error: lock ? "Compte bloqué 15 minutes après trop d'essais." : "Identifiant ou mot de passe incorrect." };
    }
    await ctx.db.patch(user._id, { failedAttempts: 0, lockedUntil: undefined });
    const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
    await ctx.db.insert("adminSessions", { userId: user._id, tokenHash: await sha256Hex(token), expiresAt: Date.now() + SESSION_MS });
    return { ok: true as const, token };
  },
});

export const signOut = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await findSession(ctx, token);
    if (session) await ctx.db.delete(session._id);
  },
});

export const me = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const user = await getAdmin(ctx, token);
    return user ? { displayName: user.displayName, username: user.username } : null;
  },
});
