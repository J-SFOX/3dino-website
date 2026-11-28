import { v } from "convex/values";
import { mutation } from "./_generated/server";

/** Login check for /admin. Returns false instead of throwing so the UI can show a message. */
export const verify = mutation({
  args: { password: v.string() },
  handler: async (_ctx, { password }) => {
    const expected = process.env.ADMIN_PASSWORD;
    return Boolean(expected) && password === expected;
  },
});
