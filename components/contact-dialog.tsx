"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MessageCircle, Send, X } from "lucide-react";
import { profile } from "@/data/profile";

export const CONTACT_EVENT = "ak:open-contact";

export function openContactDialog() {
  window.dispatchEvent(new CustomEvent(CONTACT_EVENT));
}

export function ContactDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);
  const [subject, setSubject] = useState("Video Editing Inquiry — Portfolio");
  const [note, setNote] = useState(
    "Hi Aaditya, I'd love to work with you on my upcoming YouTube / Reels project.",
  );

  useEffect(() => {
    const onOpen = () => {
      setCopiedField(null);
      ref.current?.showModal();
    };
    window.addEventListener(CONTACT_EVENT, onOpen);
    return () => window.removeEventListener(CONTACT_EVENT, onOpen);
  }, []);

  async function copyValue(value: string, field: "email" | "phone") {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(field);
    }
  }

  const gmailHref =
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(profile.email) +
    "&su=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(note);

  const mailtoHref =
    "mailto:" +
    profile.email +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(note);

  const whatsappHref =
    "https://wa.me/977" +
    profile.whatsapp +
    "?text=" +
    encodeURIComponent(`${subject}\n\n${note}`);

  return (
    <dialog
      ref={ref}
      className="orbit-card contact-dialog"
      aria-labelledby="contact-dialog-title"
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <article>
        <button
          type="button"
          className="dialog-close"
          onClick={() => ref.current?.close()}
          aria-label="Close contact options"
        >
          <X />
        </button>
        <small>DIRECT CONTACT · NEPAL</small>
        <h2 id="contact-dialog-title">Let&apos;s edit something great.</h2>
        <p className="contact-sub">
          Write a quick note below and send it straight via Gmail, WhatsApp, or
          your mail app.
        </p>

        <div className="contact-compose">
          <label>
            <span>Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </label>
          <label>
            <span>Message</span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
        </div>

        <div className="contact-actions">
          <a
            href={gmailHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-action"
          >
            <Mail size={15} /> Open in Gmail
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp-action"
          >
            <MessageCircle size={15} /> WhatsApp ({profile.whatsappDisplay})
          </a>
          <a href={mailtoHref} className="btn-secondary-action">
            <Send size={14} /> Default Mail App
          </a>
        </div>

        <div className="contact-copy-row">
          <button
            type="button"
            className="copy-pill"
            onClick={() => copyValue(profile.email, "email")}
          >
            {copiedField === "email" ? <Check size={14} /> : <Copy size={14} />}
            {copiedField === "email" ? "Copied!" : profile.email}
          </button>
          <button
            type="button"
            className="copy-pill"
            onClick={() => copyValue(profile.whatsappDisplay, "phone")}
          >
            {copiedField === "phone" ? <Check size={14} /> : <Copy size={14} />}
            {copiedField === "phone" ? "Copied!" : profile.whatsappDisplay}
          </button>
        </div>
      </article>
    </dialog>
  );
}
