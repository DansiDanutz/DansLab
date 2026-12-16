"use client";

// Moves focus without changing the URL: /GGPokerAdmin keeps the open chapter in the hash.
export function SkipLink() {
  return (
    <a
      className="dl-skip"
      href="#main"
      onClick={(event) => {
        event.preventDefault();
        document.getElementById("main")?.focus();
      }}
    >
      Skip to content
    </a>
  );
}
