const FEED_TIMEOUT_MS = 8_000;

/** Limit for reading another server, so one that never answers cannot hang a visit or a build. */
export const feedTimeout = (): AbortSignal => AbortSignal.timeout(FEED_TIMEOUT_MS);
