"use client";

import { useId, useState, useSyncExternalStore } from "react";

interface ShareBarProps {
  path: string;
  serverOrigin: string;
  text: string;
}

function subscribe() {
  return () => undefined;
}

export function ShareBar({ path, serverOrigin, text }: ShareBarProps) {
  const origin = useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => serverOrigin,
  );
  const url = `${origin}${path}`;
  const [copied, setCopied] = useState(false);
  const inputId = useId();
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          Link to this report
        </label>
        <input
          id={inputId}
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-1.5 h-11 w-full rounded-lg border border-sand bg-white/80 px-3 text-sm text-ink focus:border-moss focus:ring-2 focus:ring-moss/30 focus:outline-none"
        />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={copy}
          className="h-11 rounded-full bg-moss px-5 text-sm font-medium text-paper hover:bg-moss/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        >
          {copied ? "Copied" : "Copy link"}
        </button>
        <a
          href={tweet}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center rounded-full border border-sand px-5 text-sm text-ink hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        >
          Share on X
        </a>
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}