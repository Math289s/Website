'use client';

import React, { useState } from 'react';

const TOPICS = [
  'Student Role / Internship',
  'Software Engineering',
  'Homelab & Infrastructure',
  'General Inquiry',
] as const;

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('Student Role / Internship');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'mailto_ready' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [copiedDraft, setCopiedDraft] = useState(false);

  const mailtoHref = `mailto:hello@hessellund.dk?subject=${encodeURIComponent(
    `[${topic}] Message from ${name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nReply-To: ${email}\nTopic: ${topic}\n\n${message}`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message, company }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        mode?: 'webhook' | 'mailto_ready' | 'accepted';
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus('error');
        setFeedback(data.error || 'Could not validate message.');
        return;
      }

      if (data.mode === 'webhook' || data.mode === 'accepted') {
        setStatus('sent');
        setFeedback('Message delivered. Thanks for reaching out — I will get back to you soon.');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus('mailto_ready');
        setFeedback(
          'Your message is validated and ready. Open it in your email app or copy the formatted draft below.'
        );
      }
    } catch {
      setStatus('error');
      setFeedback('Network error. You can still email hello@hessellund.dk directly.');
    }
  };

  const handleCopyDraft = async () => {
    const formatted = `To: hello@hessellund.dk\nSubject: [${topic}] Message from ${name}\nReply-To: ${email}\n\n${message}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2500);
    } catch {
      setCopiedDraft(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-6 sm:p-8 space-y-6"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div>
        <span className="block font-mono text-[11px] uppercase tracking-wider text-[#3b414c] dark:text-slate-400 mb-2">
          Topic
        </span>
        <div role="group" aria-label="Inquiry topic" className="flex flex-wrap gap-2">
          {TOPICS.map((item) => {
            const active = topic === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-[#181c24] text-[#d8d3c7] border-[#181c24] dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-200'
                    : 'bg-[#c1baa9] border-[#a69e8e] text-[#181c24] hover:bg-[#c5beb0] dark:bg-[#0d1320] dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-wider text-[#3b414c] dark:text-slate-400 mb-1.5">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Jensen"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 focus:border-[#0b4c75] dark:focus:border-sky-400 focus:outline-none text-sm text-[#181c24] dark:text-slate-100 placeholder-[#636873] dark:placeholder-slate-500"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-wider text-[#3b414c] dark:text-slate-400 mb-1.5">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 focus:border-[#0b4c75] dark:focus:border-sky-400 focus:outline-none text-sm text-[#181c24] dark:text-slate-100 placeholder-[#636873] dark:placeholder-slate-500"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="contact-message" className="font-mono text-[11px] uppercase tracking-wider text-[#3b414c] dark:text-slate-400">
            Message
          </label>
          <span className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400 tabular-nums">
            {message.length}/2000
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about the project, student role, or infrastructure question..."
          className="w-full px-3.5 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 focus:border-[#0b4c75] dark:focus:border-sky-400 focus:outline-none text-sm text-[#181c24] dark:text-slate-100 placeholder-[#636873] dark:placeholder-slate-500 resize-y"
        />
      </div>

      <div aria-live="polite" className="space-y-3">
        {status === 'error' && (
          <div className="p-3.5 rounded-lg bg-rose-200/70 dark:bg-rose-950/40 border border-rose-400/60 dark:border-rose-500/30 text-xs text-rose-900 dark:text-rose-300">
            {feedback}
          </div>
        )}

        {status === 'sent' && (
          <div className="p-3.5 rounded-lg bg-emerald-200/60 dark:bg-emerald-950/40 border border-emerald-500/40 dark:border-emerald-500/30 text-xs text-emerald-950 dark:text-emerald-300">
            {feedback}
          </div>
        )}

        {status === 'mailto_ready' && (
          <div className="p-4 rounded-lg bg-sky-200/50 dark:bg-sky-950/35 border border-sky-600/30 dark:border-sky-500/30 space-y-3">
            <p className="text-xs text-[#181c24] dark:text-sky-200 leading-relaxed">{feedback}</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={mailtoHref}
                className="px-4 py-2 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-xs font-semibold transition-colors"
              >
                Open in Email Client -&gt;
              </a>
              <button
                type="button"
                onClick={handleCopyDraft}
                className="px-4 py-2 rounded-lg bg-[#c1baa9] hover:bg-[#c5beb0] border border-[#a69e8e] text-[#181c24] dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 text-xs font-medium dark:text-slate-200 cursor-pointer"
              >
                {copiedDraft ? 'Draft Copied' : 'Copy Formatted Draft'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#a69e8e] dark:border-slate-800">
        <p className="text-xs text-[#3b414c] dark:text-slate-400">
          Prefer email directly?{' '}
          <a href="mailto:hello@hessellund.dk" className="text-[#0b4c75] dark:text-sky-400 hover:underline font-medium">
            hello@hessellund.dk
          </a>
        </p>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="px-5 py-2.5 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 disabled:opacity-60 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          {status === 'submitting' ? 'Preparing...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
