"use client";

import "./fonts.css";
import "./globals.css";
import { ErrorNotice } from "@/components/danslab/ErrorNotice";

type GlobalErrorProps = Readonly<{ error: Error & { digest?: string }; reset: () => void }>;

// Shown only when the root layout itself fails, so it has to bring its own document.
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <head>
        <title>Something broke | DansLab</title>
      </head>
      <body>
        <main className="dl-wrap">
          <ErrorNotice digest={error.digest} onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
