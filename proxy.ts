import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Locale routing (FR default without prefix, EN under /en). Admin, API, files and Next internals are skipped. */
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
