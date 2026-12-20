"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { enquiryPaths, homeTopics, pageSuggestions, parentChoices, relationStep, schoolContact, type ChatChip, type ChatLink, type ChatReply, type EnquiryStep } from "@/content/chatbot";
import { answer, lookupStop, noStopReply, officeStatus, replyForTopic } from "@/lib/chatbot/engine";
import Icon from "./icons";
import styles from "./ChatPanel.module.css";

type Enquiry = Partial<Record<EnquiryStep["key"], string>>;
interface Message {
  id: number;
  from: "bot" | "visitor";
  reply: ChatReply;
  /** Finished enquiry, shown as a card to check and send. */
  review?: Enquiry;
  /** Personal details: never written to session storage. */
  private?: boolean;
}
type Flow = { type: "stop" } | { type: "enquiry"; step: number; data: Enquiry; editing: boolean };

const STORAGE_KEY = "nps-chat";
const STOP_QUESTION = "Which area or landmark should I look for? For example, Kukatpally or Mehdipatnam.";

const stepsFor = (data: Enquiry) => (data.relation ? enquiryPaths[data.relation].steps : [relationStep]);

/** The message question follows from the topic the parent chose. */
function stepAt(index: number, data: Enquiry): EnquiryStep {
  const step = stepsFor(data)[index];
  if (step.key !== "message" || !data.relation) return step;
  const topic = enquiryPaths[data.relation].topics.find((item) => item.label === data.topic);
  return topic ? { ...step, question: topic.question } : step;
}

/** Typed answers such as "I have a new admission" still find the right path. */
const relationFrom = (value: string) => (/\bnew\b/i.test(value) ? "New parent" : /exist|current|already/i.test(value) ? "Existing parent" : "Someone else");

function restoreMessages(): Message[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as Message[]).filter((message) => message?.reply?.text) : [];
  } catch {
    return [];
  }
}

/** Returns the tidied value, or what to tell the visitor instead. */
function checkStep(step: EnquiryStep, raw: string): { value: string } | { problem: string } {
  const value = raw.trim();
  if (step.key === "phone") {
    const digits = value.replace(/\D/g, "");
    if (!/^[+\d\s()-]+$/.test(value) || digits.length < 10 || digits.length > 15) return { problem: "That number looks incomplete. Please enter 10 digits, or include the country code if it’s outside India." };
  }
  if (step.key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return { problem: "That doesn’t look like a full email address. Please check it, or skip this step." };
  if ((step.key === "name" || step.key === "student") && !/\p{L}{2}/u.test(value)) return { problem: "Please enter the full name." };
  return { value };
}

function enquiryMessage(data: Enquiry) {
  const subject = `${data.relation} enquiry${data.topic ? `: ${data.topic}` : ""} (${data.name})`;
  const body = [relationStep, ...stepsFor(data)].filter((step) => data[step.key]).map((step) => `${step.label}: ${data[step.key]}`).join("\n");
  return { subject, body };
}

function SmartLink({ link, className, onInternal }: { link: ChatLink; className: string; onInternal: () => void }) {
  if (link.href.startsWith("/")) {
    return <Link className={className} href={link.href} onClick={onInternal}>{link.label}<Icon name="next" /></Link>;
  }
  const web = link.href.startsWith("http");
  return (
    <a className={className} href={link.href} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {link.label}
      <Icon name={link.href.startsWith("tel:") ? "phone" : "out"} />
      {web && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}

function Review({ data, onEdit }: { data: Enquiry; onEdit: (step: number) => void }) {
  const [copied, setCopied] = useState("");
  const { subject, body } = enquiryMessage(data);
  const to = schoolContact.email;
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
      setCopied("Copied");
    } catch {
      setCopied("Couldn’t copy");
    }
  }

  return (
    <div className={styles.review}>
      <dl>
        {stepsFor(data).map((step, index) => (
          <div key={step.key}>
            <dt>{step.label}</dt>
            <dd>{data[step.key] || "Not given"}</dd>
            <button type="button" onClick={() => onEdit(index)} aria-label={`Edit ${step.label.toLowerCase()}`}>Edit</button>
          </div>
        ))}
      </dl>
      <div className={styles.reviewActions}>
        <a className={styles.primary} href={`mailto:${to}?${query}`}>Open in email app<Icon name="out" /></a>
        <a className={styles.secondary} href={gmail} target="_blank" rel="noopener noreferrer">Open in Gmail</a>
        <button type="button" className={styles.secondary} onClick={copy} aria-live="polite">{copied || "Copy message"}</button>
      </div>
    </div>
  );
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>(restoreMessages);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [thinking, setThinking] = useState(false);
  const [draft, setDraft] = useState("");
  /** Last question the bot could not answer, offered as the enquiry text. */
  const [unanswered, setUnanswered] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  

  const status = officeStatus();
  const suggestions = pageSuggestions.find((item) => pathname.startsWith(item.path))!.chips;
  const step = flow?.type === "enquiry" ? stepAt(flow.step, flow.data) : null;
  const last = messages[messages.length - 1];

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((message) => !message.private).slice(-40)));
    } catch { /* Storage can be blocked; the chat still works. */ }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    // On touch screens, focusing the field would throw the keyboard up.
    if (matchMedia("(hover: hover) and (min-width: 601px)").matches) inputRef.current?.focus();
    else panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Keep the full-screen mobile sheet above the on-screen keyboard.
  useEffect(() => {
    const view = window.visualViewport;
    if (!open || !view) return;
    const fit = () => {
      panelRef.current?.style.setProperty("--view-height", `${view.height}px`);
      panelRef.current?.style.setProperty("--view-top", `${view.offsetTop}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, [open]);

  // Bring the latest question to the top so long answers read from the start.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || !open) return;
    const questions = box.querySelectorAll<HTMLElement>("[data-visitor]");
    const latest = questions[questions.length - 1];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: latest ? latest.offsetTop - 14 : 0, behavior: calm ? "auto" : "smooth" });
    // A tapped option disappears; hand keyboard focus back to the field.
    if (document.activeElement === document.body && matchMedia("(hover: hover) and (min-width: 601px)").matches) inputRef.current?.focus();
  }, [messages, thinking, open]);

  const push = (message: Omit<Message, "id">) =>
    setMessages((current) => [
      // Only the newest enquiry card stays, so an outdated one can’t be sent.
      ...(message.review ? current.filter((item) => !item.review) : current),
      { ...message, id: (current[current.length - 1]?.id ?? 0) + 1 },
    ]);
  const visitor = (text: string, isPrivate = false) => push({ from: "visitor", reply: { text }, private: isPrivate });

  function bot(reply: ChatReply, extra: Partial<Message> = {}) {
    if (timer.current) clearTimeout(timer.current);
    setThinking(true);
    timer.current = setTimeout(() => {
      setThinking(false);
      push({ from: "bot", reply, ...extra });
    }, 450);
  }

  function ask(index: number, data: Enquiry, editing: boolean) {
    setFlow({ type: "enquiry", step: index, data, editing });
    bot({ text: stepAt(index, data).question }, { private: true });
  }

  function saveStep(value: string) {
    if (flow?.type !== "enquiry" || !step) return;
    if (step.key === "relation") return ask(0, { relation: relationFrom(value) }, false);
    const data = { ...flow.data, [step.key]: value };
    const next = flow.step + 1;
    if (!flow.editing && next < stepsFor(data).length) return ask(next, data, false);
    setFlow(null);
    setUnanswered("");
    const path = enquiryPaths[data.relation!];
    const chips = [...(path.topics.find((topic) => topic.label === data.topic)?.next ?? []), ...path.next];
    bot({ text: "Here’s your message. Check the details, then open it in your email and press send. Nothing has been sent yet.", chips }, { review: data, private: true });
  }

  function goTo(chip: ChatChip) {
    if (thinking) return;
    visitor(chip.label);
    if (chip.to === "flow:new") return ask(0, { relation: "New parent" }, false);
    if (chip.to === "flow:existing") return ask(0, { relation: "Existing parent" }, false);
    if (chip.to === "flow:enquiry") return ask(0, {}, false);
    if (chip.to === "flow:stop") {
      setFlow({ type: "stop" });
      return bot({ text: STOP_QUESTION });
    }
    setFlow(null);
    bot(replyForTopic(chip.to));
  }

  function send(raw: string) {
    const text = raw.trim();
    if (!text || thinking) return;
    setDraft("");

    if (step && flow?.type === "enquiry") {
      visitor(text, true);
      // A real question part-way through gets answered, then we pick up again.
      if (text.endsWith("?") && step.key !== "message") {
        const result = answer(text);
        if (result.confident) return bot({ ...result.reply, text: `${result.reply.text}\n\nBack to your message: ${step.question}`, chips: undefined }, { private: true });
      }
      const checked = checkStep(step, text);
      return "problem" in checked ? bot({ text: checked.problem }, { private: true }) : saveStep(checked.value);
    }

    const parent = text.match(/^(?:i['’]?m |i am )?(?:an? )?(new|existing|current) parent[.!]?$/i)?.[1];
    if (parent) return goTo({ label: text, to: parent.toLowerCase() === "new" ? "flow:new" : "flow:existing" });

    visitor(text);
    if (flow?.type === "stop") {
      const stop = lookupStop(text);
      const other = answer(text);
      if (stop || (other.confident && text.split(/\s+/).length > 1)) {
        setFlow(null);
        return bot(stop ?? other.reply);
      }
      return bot({ ...noStopReply(text.slice(0, 40)), chips: undefined });
    }
    const result = answer(text);
    setUnanswered(result.confident ? "" : text);
    bot(result.reply);
  }

  function restart() {
    if (timer.current) clearTimeout(timer.current);
    setUnanswered("");
    setThinking(false);
    setFlow(null);
    setDraft("");
    setMessages([]);
  }

  function cancelFlow() {
    if (timer.current) clearTimeout(timer.current);
    setThinking(false);
    setFlow(null);
    push({ from: "bot", reply: { text: "No problem, I’ve stopped there. What else can I help with?", chips: homeTopics.map(({ label, to }) => ({ label, to })) } });
  }

  const onInternal = () => { if (matchMedia("(max-width: 600px)").matches) onClose(); };
  const onSubmit = (event: FormEvent) => { event.preventDefault(); send(draft); };

  // Answers to tap for the question currently being asked.
  const stepOptions = step
    ? [...(step.options ?? []), ...(step.key === "message" && unanswered ? [unanswered] : [])]
    : [];

  return (
    <section className={styles.panel} data-open={open} inert={!open} role="dialog" aria-label="Ask Niraj Public School" ref={panelRef} tabIndex={-1} data-lenis-prevent>
      <header className={styles.header}>
        <span className={styles.crest}><Image src="/nps-logo-icon.png" alt="" width={98} height={99} /></span>
        <div className={styles.heading}>
          <strong>Niraj Public School</strong>
          <span className={status.open ? styles.open : undefined}>{status.label}</span>
        </div>
        {messages.length > 0 && (
          <button type="button" className={styles.iconButton} onClick={restart} aria-label="Start a new chat" title="Start a new chat"><Icon name="restart" /></button>
        )}
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close chat" title="Close chat"><Icon name="close" /></button>
      </header>

      <div className={styles.conversation} ref={scrollRef}>
        {messages.length === 0 && !thinking && (
          <div className={styles.home}>
            <Image className={styles.homeCrest} src="/nps-logo-icon.png" alt="Niraj Public School crest" width={98} height={99} />
            <h2>Welcome. How can we help?</h2>
            <div className={styles.parents}>
              {parentChoices.map((choice) => (
                <button type="button" key={choice.to} onClick={() => goTo(choice)}>
                  <span><strong>{choice.label}</strong>{choice.note}</span>
                  <Icon name="next" />
                </button>
              ))}
            </div>
            <p className={styles.or}>Or ask about</p>
            <div className={styles.topics}>
              {homeTopics.map((topic) => (
                <button type="button" key={topic.label} onClick={() => goTo(topic)}>
                  <Icon name={topic.icon} />
                  {topic.label}
                </button>
              ))}
            </div>
            <div className={styles.suggestions}>
              {suggestions.map((chip) => (
                <button type="button" key={chip.label} onClick={() => goTo(chip)}>{chip.label}<Icon name="next" /></button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.messages} role="log" aria-live="polite">
          {messages.map(({ id, from, reply, review }) =>
            from === "visitor" ? (
              <p className={styles.visitor} key={id} data-visitor>{reply.text}</p>
            ) : (
              <div className={styles.bot} key={id}>
                {reply.photo && <Image className={styles.photo} src={reply.photo.src} alt={reply.photo.alt} width={640} height={360} sizes="340px" />}
                <p>{reply.text}</p>
                {reply.list && <ul>{reply.list.map((item) => <li key={item}>{item}</li>)}</ul>}
                {reply.facts && (
                  <dl className={styles.facts}>
                    {reply.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
                  </dl>
                )}
                {reply.route?.map((route) => (
                  <details className={styles.route} key={route.id} open={reply.route!.length === 1}>
                    <summary>Route {route.id}<span>{route.stops.length} stops</span></summary>
                    <ol>{route.stops.map((stop) => <li key={stop} className={stop === route.match ? styles.match : undefined}>{stop}</li>)}</ol>
                  </details>
                ))}
                {review && <Review data={review} onEdit={(index) => { if (!thinking) ask(index, review, true); }} />}
                {reply.links && (
                  <div className={styles.links}>
                    {reply.links.map((link) => <SmartLink key={link.href + link.label} link={link} className={styles.link} onInternal={onInternal} />)}
                  </div>
                )}
              </div>
            ),
          )}
        </div>

        {thinking && <div className={styles.typing} role="status"><span className="sr-only">Finding an answer</span><i /><i /><i /></div>}

        {!thinking && !flow && last?.reply.chips && (
          <div className={styles.chips}>
            {last.reply.chips.map((chip) => <button type="button" key={chip.label} onClick={() => goTo(chip)}>{chip.label}</button>)}
          </div>
        )}
        {!thinking && step && (stepOptions.length > 0 || step.optional) && (
          <div className={styles.chips}>
            {stepOptions.map((option) => <button type="button" key={option} onClick={() => { visitor(option, true); saveStep(option); }}>{option}</button>)}
            {step.optional && <button type="button" onClick={() => { visitor("Skip", true); saveStep(""); }}>Skip</button>}
          </div>
        )}
      </div>

      <div className={styles.composer}>
        {flow && (
          <div className={styles.progress}>
            <span>{flow.type === "stop" ? "Finding a bus stop" : flow.editing ? "Editing your message" : flow.data.relation ? `${flow.data.relation}, question ${flow.step + 1} of ${stepsFor(flow.data).length}` : "Message to the office"}</span>
            <button type="button" onClick={cancelFlow}>Cancel</button>
          </div>
        )}
        <form onSubmit={onSubmit} noValidate>
          <input
            // A fresh field per step, so each keeps its own keyboard and autofill.
            key={step?.key ?? "chat"}
            ref={inputRef}
            autoFocus={Boolean(flow) && !step?.options}
            type={step?.inputType ?? "text"}
            name={step?.key ?? "question"}
            autoComplete={step?.autoComplete ?? "off"}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={step?.placeholder ?? (flow ? "Type an area" : "Ask about the school")}
            aria-label={step?.question ?? (flow ? "Your area" : "Your question")}
            maxLength={step?.key === "message" ? 1000 : 200}
            enterKeyHint="send"
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking}><Icon name="send" /></button>
        </form>
        <p>Automated answers. For anything important, <a href={schoolContact.phoneHref}>call the office</a>.</p>
      </div>
    </section>
  );
}
