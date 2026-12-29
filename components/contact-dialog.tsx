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
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [subject, setSubject] = useState("Video Editing Inquiry — Portfolio");
  const [note, setNote] = useState(
    "Hi Aaditya, I'd love to work with you on my upcoming YouTube / Reels project.",
  );

  useEffect(() => {
    const onOpen = () => {
      setCopiedEmail(false);
      setCopiedPhone(false);
      if (ref.current && !ref.current.open) {
        ref.current.showModal();
      }
    };
    window.addEventListener(CONTACT_EVENT, onOpen);
    return () => window.removeEventListener(CONTACT_EVENT, onOpen);
  }, []);

  async function copyValue(value: string, field: "email" | "phone") {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback copy for restricted clipboards
      const tmp = document.createElement("textarea");
      tmp.value = value;
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.appendChild(tmp);
      tmp.select();
      try {
        document.execCommand("copy");
      } catch {}
      tmp.remove();
    }
    if (field === "email") {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } else {
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2400);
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
          your default mail app.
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
            {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
            {copiedEmail ? "Copied!" : profile.email}
          </button>
          <button
            type="button"
            className="copy-pill"
            onClick={() => copyValue(profile.whatsappDisplay, "phone")}
          >
            {copiedPhone ? <Check size={14} /> : <Copy size={14} />}
            {copiedPhone ? "Copied!" : profile.whatsappDisplay}
          </button>
        </div>
      </article>
    </dialog>
  );
}
