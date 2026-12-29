"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTracking } from "@/hooks/use-tracking";
import { SECTION_IDS } from "@/constants";
import { HtmlContent } from "@/components/html-content";
import { stripHtmlToText } from "@/lib/html";
import type { AboutItem, ContactData, HeroData } from "@/lib/types";
import styles from "./contact.module.scss";

interface ContactProps {
  contact: ContactData;
  about: AboutItem;
  hero?: HeroData;
  sectionNumber?: string;
}

const UtcClock = memo(function UtcClock() {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [utcTime, setUtcTime] = useState("UTC --:--:--");

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    let inView = false;
    let intervalId: number | null = null;

    const formatNow = () => {
      const d = new Date();
      return `UTC ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}:${String(d.getUTCSeconds()).padStart(2, "0")}`;
    };

    const stop = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const start = () => {
      if (intervalId !== null || !inView || document.hidden) return;
      setUtcTime(formatNow());
      intervalId = window.setInterval(() => {
        if (!inView || document.hidden) return;
        setUtcTime(formatNow());
      }, 1000);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0 },
    );

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    io.observe(el);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <span ref={spanRef}>{utcTime}</span>;
});

export const Contact = ({ contact, about, sectionNumber }: ContactProps) => {
  const { trackCtaClick } = useTracking();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formErrors, setFormErrors] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [copied, setCopied] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    let valid = true;
    const errors = { name: "", email: "", subject: "", message: "" };

    if (!formData.name.trim()) {
      errors.name = "Name is required";
      valid = false;
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Email is required";
      valid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email address";
      valid = false;
    }

    if (!formData.subject.trim()) {
      errors.subject = "Subject is required";
      valid = false;
    } else if (formData.subject.trim().length < 3) {
      errors.subject = "Subject must be at least 3 characters";
      valid = false;
    }

    if (!formData.message.trim()) {
      errors.message = "Message is required";
      valid = false;
    } else if (formData.message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters";
      valid = false;
    }

    setFormErrors(errors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    trackCtaClick("contact-form-submit", "form");
    if (!validateForm()) return;

    setFormStatus("loading");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || "Failed to send message");
      }
      setFormStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Error submitting form:", error);
      setFormStatus("error");
    } finally {
      window.setTimeout(() => setFormStatus("idle"), 5000);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      // Clipboard unavailable in restricted context
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const plainPhone = contact.phone ? stripHtmlToText(contact.phone) : "";
  const year = new Date().getFullYear();

  return (
    <>
      {/* Inset Dark Contact Card on Light Alabaster */}
      <section
        id={SECTION_IDS.CONTACT}
        aria-label="Contact"
        className={styles.section}
      >
        <div className={styles.card}>
          <div className={styles.grid}>
            <div className={styles.infoCol}>
              <div className={styles.badge}>
                <span className={styles.badgeDot} aria-hidden="true" />
                <span>{sectionNumber || '07'} / {contact.heading || "Contact"}</span>
              </div>

              <h2 className={styles.heading}>
                <span className={styles.primary}>
                  {contact.subheading || "Let's Talk."}
                </span>
                <br />
                <span className={styles.muted}>
                  {contact.getInTouchHeading || "Get in Touch."}
                </span>
              </h2>

              <HtmlContent
                html={contact.getInTouchText}
                className={styles.lead}
              />

              <div className={styles.details}>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={styles.emailBtn}
                >
                  <span>{contact.email}</span>
                  <span className={styles.copyLabel}>
                    {copied ? "Copied ✓" : "Copy"}
                  </span>
                </button>
                <div className={styles.metaLine}>
                  {plainPhone && <span>{plainPhone}</span>}
                  {contact.location && <span>{contact.location}</span>}
                </div>
                <div className={styles.socialRow}>
                  {about.linkedin && (
                    <a
                      href={about.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialIconBtn}
                      aria-label="LinkedIn (opens in new tab)"
                    >
                      <img
                        src="/icons/linkedin.svg"
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                        decoding="async"
                        className={styles.socialIconImg}
                      />
                    </a>
                  )}
                  {about.github && (
                    <a
                      href={about.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialIconBtn}
                      aria-label="GitHub (opens in new tab)"
                    >
                      <img
                        src="/icons/github.svg"
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                        decoding="async"
                        className={styles.socialIconImg}
                      />
                    </a>
                  )}
                  {about.codepen && (
                    <a
                      href={about.codepen}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialIconBtn}
                      aria-label="CodePen (opens in new tab)"
                    >
                      <img
                        src="/icons/codepen.svg"
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                        decoding="async"
                        className={styles.socialIconImg}
                      />
                    </a>
                  )}
                  {about.whatsappNumber && (
                    <a
                      href={`https://wa.me/${about.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(about.whatsappMessage || "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.whatsappBtn}
                      aria-label="WhatsApp (opens in new tab)"
                    >
                      <img
                        src="/icons/whatsapp.svg"
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                        decoding="async"
                        className={styles.socialIconImg}
                      />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.formPanel}>
              <div
                className="visually-hidden"
                aria-live="polite"
                aria-atomic="true"
              >
                {formStatus === "loading" && contact.formButtons.sending}
                {formStatus === "success" && contact.formMessages.success.title}
                {formStatus === "error" && contact.formMessages.error.title}
              </div>

              <form onSubmit={handleSubmit} noValidate className={styles.form}>
                <div className={styles.twoCol}>
                  <label className={styles.field}>
                    <span className={styles.label}>
                      {contact.formLabels.name}
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      autoComplete="name"
                      placeholder="Your name"
                      aria-invalid={!!formErrors.name}
                      disabled={formStatus === "loading"}
                      className={`${styles.input} ${formErrors.name ? styles.inputError : ""}`}
                    />
                    {formErrors.name && (
                      <span className={styles.errorText} role="alert">
                        {formErrors.name}
                      </span>
                    )}
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>
                      {contact.formLabels.email}
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      placeholder="you@company.com"
                      aria-invalid={!!formErrors.email}
                      disabled={formStatus === "loading"}
                      className={`${styles.input} ${formErrors.email ? styles.inputError : ""}`}
                    />
                    {formErrors.email && (
                      <span className={styles.errorText} role="alert">
                        {formErrors.email}
                      </span>
                    )}
                  </label>
                </div>

                <label className={styles.field}>
                  <span className={styles.label}>
                    {contact.formLabels.subject}
                  </span>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Role, project, or collaboration"
                    aria-invalid={!!formErrors.subject}
                    disabled={formStatus === "loading"}
                    className={`${styles.input} ${formErrors.subject ? styles.inputError : ""}`}
                  />
                  {formErrors.subject && (
                    <span className={styles.errorText} role="alert">
                      {formErrors.subject}
                    </span>
                  )}
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>
                    {contact.formLabels.message}
                  </span>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell me about what you're building..."
                    aria-invalid={!!formErrors.message}
                    disabled={formStatus === "loading"}
                    className={`${styles.textarea} ${formErrors.message ? styles.inputError : ""}`}
                  />
                  {formErrors.message && (
                    <span className={styles.errorText} role="alert">
                      {formErrors.message}
                    </span>
                  )}
                </label>

                <div className={styles.submitRow}>
                  <button
                    type="submit"
                    disabled={formStatus === "loading"}
                    className={styles.submitBtn}
                  >
                    <span>
                      {formStatus === "loading"
                        ? contact.formButtons.sending
                        : `${contact.formButtons.submit} ↗`}
                    </span>
                  </button>

                  {formStatus === "success" && (
                    <span className={styles.successNote} role="status">
                      ✓ {contact.formMessages.success.title} —{" "}
                      {contact.formMessages.success.text}
                    </span>
                  )}
                  {formStatus === "error" && (
                    <span className={styles.errorNote} role="alert">
                      {contact.formMessages.error.title}:{" "}
                      {contact.formMessages.error.text}
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA & Telemetry Footer */}
      <footer className={styles.footer} role="contentinfo">
        <div className={styles.footerCta}>
          <h2 className={styles.ctaHeading}>
            <span className={styles.primary}>
              {contact.footer?.ctaHeadingPrimary || "Let's Build Something"}
            </span>
            <br />
            <span className={styles.muted}>
              {contact.footer?.ctaHeadingMuted || "Scalable"}{" "}
            </span>
            <span className={styles.serifPink}>
              {contact.footer?.ctaHeadingAccent || "Together."}
            </span>
          </h2>
          <div className={styles.ctaButtons}>
            <a href={`#${SECTION_IDS.CONTACT}`} className={styles.btnPink}>
              {contact.footer?.primaryCtaLabel || "Start a Conversation ↗"}
            </a>
            <Link
              href={contact.footer?.secondaryCtaHref || "/projects"}
              className={styles.btnLight}
            >
              {contact.footer?.secondaryCtaLabel || "Explore Work"}
            </Link>
          </div>
        </div>

        <div className={styles.pixelHorizon} aria-hidden="true" />

        <div className={styles.telemetry}>
          <div className={styles.telemetryInner}>
            <span className={styles.telemetryLoc}>
              <span className={styles.badgeDot} aria-hidden="true" />
              {contact.location || "Bangalore, India"} · Remote
            </span>
            <UtcClock />
            <span className={styles.pinkText}>
              {contact.footer?.telemetryBadge || "Next.js 16 · Cloudflare"}
            </span>
          </div>
        </div>

        <div className={styles.wordmarkWrap} aria-hidden="true">
          <div className={styles.wordmark}>
            <span className={styles.primary}>
              {contact.footer?.wordmarkPrimary || "From Ask to"}{" "}
            </span>
            <span className={styles.serifPink}>
              {contact.footer?.wordmarkAccent || "Done."}
            </span>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.bottomInner}>
            <span>
              © {year} {contact.footer?.copyrightName || "Aliya Sayed"}. All rights reserved.
            </span>
            <a href={`#${SECTION_IDS.HOME}`} className={styles.backTop}>
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
