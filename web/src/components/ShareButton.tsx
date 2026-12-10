"use client";

import { useEffect, useState } from "react";

import styles from "./ShareButton.module.css";

export type ShareLabels = { label: string; title: string; copied: string; failed: string };

/**
 * Shares the current page. Uses the device's share sheet where there is one
 * (phones, Safari, Edge); otherwise copies the address to the clipboard.
 */
export function ShareButton({ labels }: { labels: ShareLabels }) {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  async function share() {
    const data = { title: document.title, url: window.location.href };
    if (typeof navigator.share === "function" && navigator.canShare?.(data) !== false) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(data.url);
      setNotice(labels.copied);
    } catch {
      setNotice(labels.failed);
    }
  }

  return (
    <span className={styles.wrap}>
      <button type="button" className={styles.button} onClick={share} title={labels.title}>
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M10 12.5V2.5M6.5 6 10 2.5 13.5 6M6 9H4.5v8.5h11V9H14" />
        </svg>
        {labels.label}
      </button>
      <span className={styles.notice} role="status" aria-live="polite">
        {notice}
      </span>
    </span>
  );
}
