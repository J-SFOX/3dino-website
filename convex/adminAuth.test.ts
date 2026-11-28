import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import { newTest } from "./test.setup";

async function signIn(t: ReturnType<typeof newTest>, password: string) {
  return t.mutation(api.adminAuth.signIn, { username: "owner", password });
}

async function withAdmin() {
  const t = newTest();
  await t.mutation(internal.adminAuth.createUser, { username: "Owner", displayName: "Owner", password: "correct horse battery" });
  return t;
}

test("signIn with the right password returns a token that me() accepts", async () => {
  const t = await withAdmin();
  const res = await signIn(t, "correct horse battery");
  if (!res.ok) throw new Error(res.error);
  const token = res.token;
  expect(token).toMatch(/^[A-Za-z0-9_-]{40,}$/);
  expect(await t.query(api.adminAuth.me, { token })).toEqual({ displayName: "Owner", username: "owner" });
});

test("signIn with a wrong password returns an error and me() rejects a fake token", async () => {
  const t = await withAdmin();
  expect(await signIn(t, "nope")).toEqual({ ok: false, error: expect.stringMatching(/incorrect/i) });
  expect(await t.query(api.adminAuth.me, { token: "fake-token-value" })).toBeNull();
});

test("5 failed attempts lock the account even for the right password", async () => {
  const t = await withAdmin();
  for (let i = 0; i < 5; i++) expect((await signIn(t, "bad")).ok).toBe(false);
  expect(await signIn(t, "correct horse battery")).toEqual({ ok: false, error: expect.stringMatching(/bloqué/) });
});

test("admin queries refuse callers without a valid session", async () => {
  const t = await withAdmin();
  await expect(t.query(api.orders.adminList, { token: "not-a-session" })).rejects.toThrow(/Accès refusé/);
});

test("signOut invalidates the token", async () => {
  const t = await withAdmin();
  const res = await signIn(t, "correct horse battery");
  if (!res.ok) throw new Error(res.error);
  const token = res.token;
  await t.mutation(api.adminAuth.signOut, { token });
  expect(await t.query(api.adminAuth.me, { token })).toBeNull();
});
