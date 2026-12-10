"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import type { Filter } from "@/lib/filter";

import styles from "./AgentDrawer.module.css";

const AskBox = dynamic(() => import("./AskBox").then((module) => module.AskBox), { ssr: false });

export function AgentDrawer(props: { regions: string[]; onShow: (filter: Filter) => void }) {
  const t = useTranslations("ask");
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.launcher}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="earthquake-agent"
        onClick={() => setOpen(true)}
      >
        <ChatIcon />
        <span>{t("launcher")}</span>
      </button>

      <dialog
        ref={dialog}
        id="earthquake-agent"
        className={styles.drawer}
        aria-labelledby="earthquake-agent-title"
        onClose={() => setOpen(false)}
      >
        <div className={styles.header}>
          <div>
            <h2 id="earthquake-agent-title">{t("title")}</h2>
            <p className={styles.browserOnly}>{t("browserOnly")}</p>
            <p>{t("note")}</p>
          </div>
          <button type="button" className={styles.close} aria-label={t("close")} onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
        </div>
        <div className={styles.body}>
          <AskBox regions={props.regions} onShow={props.onShow} embedded />
        </div>
      </dialog>
    </>
  );
}

function ChatIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
      <path d="M5 5.5h14v10H9l-4 3v-13Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8.5 9h7M8.5 12h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
      <path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
