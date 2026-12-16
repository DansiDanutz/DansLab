import { NextResponse, type NextRequest } from "next/server";

import { refuseAudit } from "@/lib/audit-gate";

/**
 * Gates the INTERNAL fleet audit dashboard (/audit) behind HTTP Basic Auth.
 *
 * DansLab is a public marketing site with no user system, and the audit
 * dashboard exposes internal security posture (which projects are unaudited),
 * so it must never be public. The page is served by the /audit route handler
 * (src/app/audit/route.ts), which makes the same check again in case a request
 * ever skips this one; it is deliberately NOT under /public, where a static
 * file would bypass both.
 */
export const config = { matcher: ["/audit"] };

export function middleware(req: NextRequest): Response {
  return refuseAudit(req) ?? NextResponse.next();
}
