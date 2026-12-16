import { refuseAudit } from "@/lib/audit-gate";
import { renderAuditPage } from "@/lib/audit-page";

// src/middleware.ts already checks the login. It is checked again here because Next.js has had
// bugs that let a request skip middleware.
// Fleet data comes from the private AUDIT_DATA env var, never from the repo.
export const dynamic = "force-dynamic";

export function GET(request: Request): Response {
  const refused = refuseAudit(request);
  if (refused) return refused;

  return new Response(renderAuditPage(process.env.AUDIT_DATA), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
