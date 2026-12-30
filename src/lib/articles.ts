import { AGENTS_KEPT_FILM_ID, AGENTS_KEPT_PATH } from "./agents-kept";
import { COST_AUDIT_FILM_ID, COST_AUDIT_PATH } from "./cost-audit";

/** The written article that belongs to a film, linked from the film's page. */
export const FILM_ARTICLES: Readonly<Record<string, Readonly<{ path: string; label: string }>>> = {
  [COST_AUDIT_FILM_ID]: { path: COST_AUDIT_PATH, label: "Read the figures" },
  [AGENTS_KEPT_FILM_ID]: { path: AGENTS_KEPT_PATH, label: "Read the article" },
};
