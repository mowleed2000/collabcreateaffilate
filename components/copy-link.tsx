"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  return (
    <div className="link-row">
      <code>{url}</code>
      <button
        type="button"
        className="button button-small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setState("copied");
          } catch {
            setState("failed");
          }
        }}
      >
        {state === "copied" ? "Copied" : state === "failed" ? "Select the link" : "Copy link"}
      </button>
      <span className="sr-only" role="status">
        {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed. Select the link instead." : ""}
      </span>
    </div>
  );
}
