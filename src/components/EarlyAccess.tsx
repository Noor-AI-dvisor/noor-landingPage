import React, { useEffect, useRef, useState } from 'react'
import { COUNTRIES } from '../data/countryCodes'

const GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSemKZKGoKLmQDEs5tN0HVLL-ypd9JHyvlSbAgSuSuuHWUrM1Q/formResponse'

// Each "entry" is the ID of a question in the Google Form.
const GROUPS = [
  {
    title: 'About you',
    fields: [
      { key: 'name',     entry: 'entry.1848590352', label: 'Name',     type: 'text',  placeholder: 'Full name',          autoComplete: 'name',               wide: true },
      { key: 'position', entry: 'entry.247164890',  label: 'Position', type: 'text',  placeholder: 'e.g. Counsellor',    autoComplete: 'organization-title', wide: false },
      { key: 'phone',    entry: 'entry.992071590',  label: 'Phone',    type: 'tel',   placeholder: '1001234567',         autoComplete: 'tel-national',       wide: false},
      { key: 'email',    entry: 'entry.57809199',   label: 'Email',    type: 'email', placeholder: 'you@school.edu',     autoComplete: 'email',              wide: true },
    ],
  },
  {
    title: 'Your school',
    fields: [
      { key: 'school',  entry: 'entry.564030568', label: 'School name',    type: 'text', placeholder: 'Name of your school', autoComplete: 'organization', wide: false },
      // "text" rather than "url" so addresses without https:// are accepted
      { key: 'website', entry: 'entry.893294996', label: 'School website', type: 'text', placeholder: 'school.edu',          autoComplete: 'url',          wide: false },
    ],
  },
] as const

const FIELDS = GROUPS.flatMap(g => [...g.fields])

type FieldKey = (typeof FIELDS)[number]['key']

const EMPTY_VALUES: Record<FieldKey, string> = {
  name: '', phone: '', position: '', school: '', website: '', email: '',
}

const BENEFITS = [
  'Personalised AI guidance for every student',
  'Counsellor dashboard with real-time cohort insights',
  'Multidisciplinary gamified missions',
  'Instant Study Pathway Card generation',
]

const EarlyAccessSection: React.FC = () => {
  const [values, setValues] = useState(EMPTY_VALUES)
  const [msg, setMsg] = useState<{ text: string; color: string } | null>(null)
  const [sending, setSending] = useState(false)
  const [country, setCountry] = useState('EG')
  const [sent, setSent] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const leftRef    = useRef<HTMLDivElement>(null)
  const rightRef   = useRef<HTMLDivElement>(null)
  const firedRef   = useRef(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || firedRef.current) return
        firedRef.current = true
        leftRef.current?.classList.add('revealed')
        setTimeout(() => rightRef.current?.classList.add('revealed'), 160)
      },
      { threshold: 0.15 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const dial = COUNTRIES.find(c => c.iso === country)!.dial

  // Full international number. A typed "+…" number is kept as it is; otherwise
  // the trunk "0" is dropped (except in Italy, where it is part of the number).
  const fullPhone = () => {
    const typed = values.phone.trim()
    if (typed.startsWith('+')) return typed
    return `+${dial} ${country === 'IT' ? typed : typed.replace(/^0+/, '')}`
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (FIELDS.some(f => !values[f.key].trim())) {
      setMsg({ text: 'Please fill in all fields.', color: 'var(--gold-2)' })
      return
    }
    if (!values.email.includes('@')) {
      setMsg({ text: 'Please enter a valid email.', color: 'var(--gold-2)' })
      return
    }
    setSending(true)
    setMsg({ text: 'Sending…', color: 'var(--muted)' })
    try {
      // Google Form: posts straight to the form's formResponse endpoint.
      // "no-cors" means the browser can't read Google's reply, so a resolved
      // request is treated as success (network failures still throw below).
      const body = new URLSearchParams(
        FIELDS.map(f => [f.entry, f.key === 'phone' ? fullPhone() : values[f.key].trim()])
      )
      await fetch(GOOGLE_FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      })
      setMsg(null)
      setSent(true)
    } catch {
      setMsg({ text: 'Network error. Please email us at nooraiadvisor@gmail.com.', color: 'var(--gold-2)' })
    } finally {
      setSending(false)
    }
  }

  const filled = FIELDS.filter(f => values[f.key].trim()).length
  const progress = sent ? 1 : filled / FIELDS.length

  return (
    <section
      id="early-access"
      ref={sectionRef}
      className="py-[clamp(80px,12vh,140px)] px-[clamp(24px,6vw,80px)] lg:px-[clamp(64px,13vw,220px)] border-t border-[var(--border)] relative overflow-hidden transition-[background] duration-300"
    >
      {/* Decorative radial */}
      <div className="absolute -bottom-[120px] -left-[120px] w-[480px] h-[480px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, var(--ea-blob) 0%, transparent 70%)' }} />

      <div className="max-w-[1100px] 3xl:max-w-[1560px] 4xl:max-w-[1780px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-[clamp(48px,7vw,96px)] items-center">

        {/* Left: copy */}
        <div className="ea-left flex flex-col" ref={leftRef}>
          <h2 className="font-display text-[clamp(36px,4vw,58px)] 3xl:text-[64px] 4xl:text-[70px] font-normal leading-[1.1] tracking-[-0.02em] text-[var(--text-h)] mb-5">
            Ready to bring <em className="italic text-accent">Noor</em><br />to your school?
          </h2>

          <p className="text-[clamp(15px,1.1vw,17px)] 3xl:text-[19px] 4xl:text-[20px] leading-[1.75] text-[var(--text-b)] max-w-[420px] 3xl:max-w-[480px] mb-9">
            We're opening early access to selected schools right now. Be among the first to see Noor in action, no commitment required.
          </p>

          <div className="flex flex-col gap-3.5">
            {BENEFITS.map(b => (
              <div key={b} className="flex items-center gap-3.5">
                <div className="w-[22px] h-[22px] rounded-[6px] shrink-0 bg-[var(--accent-dim)] border border-[rgba(29,158,117,0.22)] flex items-center justify-center">
                  <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                    <path d="M1 4.5l3 3 6-6" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-[15px] font-medium text-[var(--text-b)] leading-[1.4]">{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: form card */}
        <div className="ea-right min-w-0" ref={rightRef}>
          <div className="bg-[var(--surface-s)] border border-[var(--sol-border)] rounded-[24px] px-6 sm:px-9 3xl:px-12 py-8 sm:py-9 3xl:py-12 shadow-card">
            <h3 className="font-display text-[clamp(24px,2.2vw,30px)] font-medium leading-[1.2] text-[var(--text-h)] mb-1.5">
              Get Early Access
            </h3>
            <p className="text-[14px] text-[var(--text-b)] leading-[1.5]">
              No credit card or setup fee. We reply within 48 hours.
            </p>

            {/* Path of light: fills as the form is completed */}
            <div
              className="ea-path mt-5 mb-7"
              role="progressbar"
              aria-label="Form completion"
              aria-valuemin={0}
              aria-valuemax={FIELDS.length}
              aria-valuenow={sent ? FIELDS.length : filled}
              style={{ '--p': progress } as React.CSSProperties}
            >
              <span className="ea-path-fill" />
              <span className="ea-path-light" data-lit={progress === 1} />
            </div>

            {sent ? (
              <div role="status" className="py-8 text-center">
                <p className="font-display text-[24px] leading-[1.3] text-[var(--text-h)] mb-2">
                  Request sent
                </p>
                <p className="text-[15px] leading-[1.6] text-[var(--text-b)]">
                  Thank you, {values.name.trim()}. We'll be in touch about {values.school.trim()} within 48 hours.
                </p>
              </div>
            ) : (
              <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                {GROUPS.map(group => (
                  <fieldset key={group.title} className="min-w-0">
                    <legend className="font-display text-[17px] font-medium text-[var(--text-h)] mb-3">
                      {group.title}
                    </legend>
                    <div className="flex flex-wrap gap-x-3 gap-y-3.5">
                      {group.fields.map(f => (
                        <label key={f.key} className={`flex flex-col gap-1.5 min-w-0 ${f.wide ? 'basis-full' : f.key === 'phone' ? 'grow basis-[180px]' : f.key === 'position' ? 'grow-[1.4] basis-[210px]' : 'grow basis-[150px]'}`}>
                          <span className="text-[13px] font-medium text-[var(--text-b)]">{f.label}</span>
                          <span className="flex gap-1.5">
                            {f.key === 'phone' && (
                              <span className="ea-code">
                                <span aria-hidden="true">+{dial}</span>
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
                                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                <select
                                  aria-label="Country code"
                                  autoComplete="tel-country-code"
                                  value={country}
                                  onChange={e => setCountry(e.target.value)}
                                >
                                  {COUNTRIES.map(c => (
                                    <option key={c.iso} value={c.iso}>{c.name} (+{c.dial})</option>
                                  ))}
                                </select>
                              </span>
                            )}
                            <input
                              id={`${f.key}-input`}
                              name={f.key}
                              type={f.type}
                              aria-label={f.label}
                              required
                              placeholder={f.placeholder}
                              autoComplete={f.autoComplete}
                              value={values[f.key]}
                              onChange={e => {
                                const { value } = e.target
                                setValues(v => ({ ...v, [f.key]: value }))
                              }}
                              className={`ea-input ${f.key === 'phone' ? '!px-2.5' : ''}`}
                            />
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}

                <div className="flex flex-col gap-3">
                  <button type="submit" className="ea-submit" disabled={sending}>
                    {sending ? 'Sending…' : 'Get Early Access'}
                  </button>
                  {msg && (
                    <p role="status" className="text-[13px] font-medium text-center" style={{ color: msg.color }}>
                      {msg.text}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default EarlyAccessSection
