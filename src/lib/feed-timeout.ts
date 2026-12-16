const FEED_TIMEOUT_MS = 8_000;

/** Limit for reading another server, so one that never answers cannot hang a visit or a build. */
export const feedTimeout = (ms: number = FEED_TIMEOUT_MS): AbortSignal => AbortSignal.timeout(ms);
