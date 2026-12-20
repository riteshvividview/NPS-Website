"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SchoolChatbot.module.css";

// The answers and conversation UI only download when someone opens the chat.
const loadPanel = () => import("./ChatPanel");
const ChatPanel = dynamic(loadPanel, { ssr: false });

const HINT_KEY = "nps-chat-hint";

export default function SchoolChatbot() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [hint, setHint] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  const dismissHint = useCallback(() => {
    setHint(false);
    try { sessionStorage.setItem(HINT_KEY, "1"); } catch { /* Storage can be blocked. */ }
  }, []);

  // One quiet invitation per visit, once the visitor has had time to look around.
  useEffect(() => {
    try { if (sessionStorage.getItem(HINT_KEY)) return; } catch { return; }
    const show = setTimeout(() => setHint(true), 12000);
    const hide = setTimeout(dismissHint, 24000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [dismissHint]);

  function openChat() {
    setStarted(true);
    setOpen(true);
    dismissHint();
  }

  const closeChat = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <>
      <div className={styles.dock} hidden={open}>
        {hint && (
          <div className={styles.hint}>
            <button type="button" onClick={openChat}>Questions about admissions or bus routes? Ask here.</button>
            <button type="button" className={styles.dismiss} onClick={dismissHint} aria-label="Dismiss">×</button>
          </div>
        )}
        <button type="button" ref={launcher} className={styles.launcher} onClick={openChat} onPointerEnter={loadPanel} onFocus={loadPanel} aria-haspopup="dialog" aria-label="Ask Niraj Public School">
          <span className={styles.crest}><Image src="/nps-logo-icon.png" alt="" width={98} height={99} /></span>
          <span className={styles.label}>Ask NPS</span>
        </button>
      </div>
      {started && <ChatPanel open={open} onClose={closeChat} />}
    </>
  );
}
