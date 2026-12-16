import { checkAuditAccess } from "@/lib/basic-auth";

const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * The response for a visitor who may not see /audit, or null for one who may.
 * Set AUDIT_USER and AUDIT_PASS in the deployment env. If either is unset, in any
 * environment, the route fails CLOSED (503) rather than serving the dashboard openly.
 */
export function refuseAudit(request: Request): Response | null {
  const access = checkAuditAccess(
    process.env.AUDIT_USER,
    process.env.AUDIT_PASS,
    request.headers.get("authorization") ?? "",
  );

  if (access === "allowed") return null;
  if (access === "unconfigured") {
    return new Response("Audit dashboard is not configured.", { status: 503, headers: NO_STORE });
  }
  // Header values are Latin-1 only, so the realm stays plain ASCII.
  return new Response("Authentication required.", {
    status: 401,
    headers: { ...NO_STORE, "WWW-Authenticate": 'Basic realm="DansLab internal", charset="UTF-8"' },
  });
}
