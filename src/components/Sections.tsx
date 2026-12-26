'use client'

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from 'motion/react'
import { ArrowUpRightIcon, CheckIcon, CopyIcon, XIcon } from 'lucide-react'
import { languageFilters, profile, repos, type Repo } from '../data/site'
import { cn } from '../lib/utils'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
}

function yearOf(iso: string) {
  return new Date(iso).getUTCFullYear()
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function repositoryCount(count: number) {
  return `${count} ${count === 1 ? 'repository' : 'repositories'}`
}

function useReveal() {
  const reduced = Boolean(useReducedMotion())
  return (delay = 0) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: reduced ? { duration: 0 } : { duration: 0.6, delay, ease: EASE },
  })
}

/* ------------------------------------------------------------------ */
/*  About                                                              */
/* ------------------------------------------------------------------ */

function AboutSection() {
  const reveal = useReveal()

  return (
    <section id='about' className='np-section' aria-labelledby='about-title'>
      <div className='np-wrap'>
        <m.div className='np-head' data-reveal {...reveal()}>
          <p className='np-kicker' aria-hidden='true'>
            01
          </p>
          <h2 className='np-title' id='about-title'>
            About
          </h2>
        </m.div>
        <div className='np-about-grid'>
          <m.div data-reveal {...reveal(0.05)}>
            <p className='np-about-lead'>
              I graduated from Nahdlatul Ulama University in Jepara with a degree in Islamic Religious Education.
              Programming caught my interest much earlier, in middle school.
            </p>
            <p className='np-about-body'>
              HTML and JavaScript were my first languages, and I have taught myself everything since. Right now I'm
              building projects for rooted Android devices.
            </p>
          </m.div>
          <m.dl className='np-facts' data-reveal {...reveal(0.12)}>
            <div className='np-fact'>
              <dt>Education</dt>
              <dd>{profile.education}</dd>
            </div>
            <div className='np-fact'>
              <dt>Born</dt>
              <dd>
                {profile.birthPlace}, {profile.birthDate}
              </dd>
            </div>
            <div className='np-fact'>
              <dt>Based in</dt>
              <dd>
                {profile.location} ({profile.timezone})
              </dd>
            </div>
          </m.dl>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Projects                                                           */
/* ------------------------------------------------------------------ */

function ProjectsSection() {
  const reveal = useReveal()
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<Repo | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const visible = useMemo(
    () => (filter === 'All' ? repos : repos.filter((repo) => repo.language === filter)),
    [filter],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selected && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!selected && dialog.open) {
      dialog.close()
    }
  }, [selected])

  const handleBackdrop = (event: ReactMouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) dialogRef.current?.close()
  }

  return (
    <section id='projects' className='np-section' aria-labelledby='projects-title'>
      <div className='np-wrap'>
        <m.div className='np-head' data-reveal {...reveal()}>
          <p className='np-kicker' aria-hidden='true'>
            02
          </p>
          <div className='np-projects-head'>
            <h2 className='np-title' id='projects-title'>
              Projects
            </h2>
            <p className='np-section-note'>
              {repos.length} public repositories from github.com/fuckyoustan: Android apps, modules, utilities, and an
              Astro template.
            </p>
          </div>
        </m.div>

        <m.div className='np-filters' role='group' aria-label='Filter projects by language' data-reveal {...reveal(0.05)}>
          {languageFilters.map((language) => (
            <button
              key={language}
              type='button'
              className='np-filter'
              aria-pressed={filter === language}
              onClick={() => setFilter(language)}
            >
              {language}
            </button>
          ))}
        </m.div>

        <p className='sr-only' aria-live='polite'>
          {repositoryCount(visible.length)} shown.
        </p>

        <div className='np-project-list'>
          <AnimatePresence initial={false}>
            {visible.map((repo) => {
              const featured = repo.name === repos[0].name
              return (
                <m.article
                  key={repo.name}
                  layout='position'
                  data-reveal
                  className={cn('np-project', featured && 'np-project--featured')}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <span className='np-project-index' aria-hidden='true'>
                    {pad(repos.indexOf(repo) + 1)}
                  </span>
                  <div className='np-project-main'>
                    <h3 className='np-project-title'>{repo.name}</h3>
                    <p className='np-project-desc'>{repo.description}</p>
                    {repo.topics.length > 0 && (
                      <ul className='np-project-topics' aria-label={`Topics for ${repo.name}`}>
                        {repo.topics.map((topic) => (
                          <li key={topic}>#{topic}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className='np-project-side'>
                    <p className='np-project-meta'>
                      {repo.language} · {plural(repo.stars, 'star')} · {plural(repo.forks, 'fork')}
                    </p>
                    <div className='np-project-actions'>
                      <button
                        type='button'
                        className='np-project-details'
                        onClick={() => setSelected(repo)}
                        aria-haspopup='dialog'
                      >
                        Details
                      </button>
                      <a
                        className='np-project-repo'
                        href={repo.html_url}
                        target='_blank'
                        rel='noreferrer'
                        aria-label={`Open ${repo.name} on GitHub`}
                      >
                        <ArrowUpRightIcon strokeWidth={2} aria-hidden='true' />
                      </a>
                    </div>
                  </div>
                </m.article>
              )
            })}
          </AnimatePresence>
        </div>

        {visible.length === 0 && (
          <div className='np-empty'>
            <p>No repositories use {filter} right now. Choose All to see every project again.</p>
            <button type='button' className='np-btn np-btn--outline' onClick={() => setFilter('All')}>
              Show all repositories
            </button>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className='np-dialog'
        aria-labelledby='project-dialog-title'
        onClose={() => setSelected(null)}
        onClick={handleBackdrop}
      >
        {selected && (
          <div className='np-dialog-inner'>
            <button
              type='button'
              className='np-icon-btn np-dialog-close'
              onClick={() => dialogRef.current?.close()}
              aria-label='Close project details'
            >
              <XIcon size={18} strokeWidth={2} aria-hidden='true' />
            </button>
            <p className='np-dialog-kicker'>
              {selected.language} · {yearOf(selected.updated_at)}
            </p>
            <h2 className='np-dialog-title' id='project-dialog-title'>
              {selected.name}
            </h2>
            <p className='np-dialog-desc'>{selected.description}</p>
            <dl className='np-dialog-meta'>
              <div>
                <dt>Stars</dt>
                <dd>{selected.stars}</dd>
              </div>
              <div>
                <dt>Forks</dt>
                <dd>{selected.forks}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{selected.language}</dd>
              </div>
            </dl>
            <div className='np-dialog-topics'>
              {selected.topics.length > 0 ? (
                selected.topics.map((topic) => <span key={topic}>#{topic}</span>)
              ) : (
                <span>No topics.</span>
              )}
            </div>
            <p className='np-dialog-updated'>Last updated {formatDate(selected.updated_at)}.</p>
            <div className='np-dialog-actions'>
              <a className='np-btn np-btn--filled' href={selected.html_url} target='_blank' rel='noreferrer'>
                View on GitHub
                <ArrowUpRightIcon aria-hidden='true' />
              </a>
              {selected.homepage && (
                <a className='np-btn np-btn--outline' href={selected.homepage} target='_blank' rel='noreferrer'>
                  Website
                  <ArrowUpRightIcon aria-hidden='true' />
                </a>
              )}
              <button type='button' className='np-btn np-btn--outline' onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Languages                                                          */
/* ------------------------------------------------------------------ */

function SkillsSection() {
  const reveal = useReveal()

  return (
    <section id='skills' className='np-section' aria-labelledby='skills-title'>
      <div className='np-wrap'>
        <div className='np-skills-head'>
          <m.div data-reveal {...reveal()}>
            <p className='np-kicker' aria-hidden='true'>
              03
            </p>
            <h2 className='np-title' id='skills-title'>
              Languages
            </h2>
          </m.div>
          <m.p className='np-skills-note' data-reveal {...reveal(0.08)}>
            Eight languages I'm learning and building with.
          </m.p>
        </div>
        <ul className='np-langs'>
          {profile.languages.map((language, index) => (
            <m.li key={language} className='np-lang' data-reveal {...reveal(0.03 * index)}>
              <span className='np-lang-index' aria-hidden='true'>
                {pad(index + 1)}
              </span>
              <span className='np-lang-name'>{language}</span>
            </m.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Contact                                                            */
/* ------------------------------------------------------------------ */

function ContactSection() {
  const reveal = useReveal()
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  const copyEmail = async () => {
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) {
      try {
        const field = document.createElement('textarea')
        field.value = profile.email
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        ok = document.execCommand('copy')
        field.remove()
      } catch {
        ok = false
      }
    }
    setCopied(ok)
    setMessage(
      ok
        ? 'Email copied to clipboard.'
        : `The browser blocked copying. The address is ${profile.email}, select it above.`,
    )
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setCopied(false)
      setMessage('')
    }, 3600)
  }

  return (
    <section id='contact' className='np-contact' aria-labelledby='contact-title'>
      <div className='np-wrap np-contact-inner'>
        <m.div data-reveal {...reveal()}>
          <p className='np-kicker' aria-hidden='true'>
            04
          </p>
          <h2 className='np-contact-title' id='contact-title'>
            Want to work together or talk about Android?
          </h2>
          <p className='np-contact-sub'>Copy my email below, or find me on these platforms.</p>
        </m.div>
        <m.div className='np-contact-panel' data-reveal {...reveal(0.1)}>
          <a className='np-contact-email' href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <button type='button' className='np-btn np-btn--inverse np-copy' onClick={copyEmail}>
            {copied ? <CheckIcon aria-hidden='true' /> : <CopyIcon aria-hidden='true' />}
            {copied ? 'Copied' : 'Copy email'}
          </button>
          <ul className='np-contact-socials' aria-label='Social profiles'>
            {profile.socials.map((social) => (
              <li key={social.url}>
                <a className='np-contact-social' href={social.url} target='_blank' rel='noreferrer'>
                  <span className='np-contact-social-name'>
                    {social.label}
                    <span className='np-contact-social-handle'>{social.handle}</span>
                  </span>
                  <ArrowUpRightIcon aria-hidden='true' />
                </a>
              </li>
            ))}
          </ul>
        </m.div>
      </div>
      <div className='np-snackbar' role='status' aria-live='polite' data-open={message ? 'true' : 'false'}>
        {message}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Root                                                               */
/* ------------------------------------------------------------------ */

export function PortfolioSections() {
  return (
    <LazyMotion features={domAnimation}>
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />
    </LazyMotion>
  )
}

export default PortfolioSections
