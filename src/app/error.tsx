"use client";

import { ErrorNotice } from "@/components/danslab/ErrorNotice";

type ErrorPageProps = Readonly<{ error: Error & { digest?: string }; reset: () => void }>;

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return <ErrorNotice digest={error.digest} onRetry={reset} />;
}
