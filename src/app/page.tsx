import { ArrowDown, ArrowUpRight, ArrowUp, Mail, Download } from "lucide-react";
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/icons";
import { PromptTest } from "@/components/PromptTest";
import { SoundToggle } from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MobileMenu } from "@/components/MobileMenu";
import { World } from "@/components/world/World";
import { ClippyDemo } from "@/components/play/ClippyDemo";
import { ProjectToy } from "@/components/play/ProjectToy";
import { JobToy } from "@/components/play/JobToy";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import {
  nav,
  profile,
  projects,
  clippy,
  conversa,
  socials,
  experience,
  skills,
  voiceLine,
} from "@/lib/content";

function Socials() {
  return (
    <div className="socials">
      <a aria-label="GitHub" href={socials.github}>
        <GithubIcon size={21} />
      </a>
      <a aria-label="LinkedIn" href={socials.linkedin}>
        <LinkedinIcon size={20} />
      </a>
      <a aria-label="X" href={socials.twitter}>
        <XIcon size={19} />
      </a>
      <a aria-label="Email" href={"mailto:" + socials.email}>
        <Mail size={22} />
      </a>
    </div>
  );
}

export default function Home() {
  const links = nav.map((n) => (
    <a key={n.href} href={n.href}>
      {n.label}
    </a>
  ));
  return (
    <>
      <a className="skip-content" href="#intro">
        Skip 3D world and read portfolio
      </a>
      <header id="top">
        <div className="wrap">
          <a className="brand" href="#top">
            <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="9" fill="#ff6028" />
              <path
                stroke="#191916"
                fill="none"
                strokeWidth="4"
                d="M8 11l9 9-9 9m12-1h12"
              />
            </svg>
            Ronit Jain
          </a>
          <nav>{links}</nav>
          <div className="tools">
            <SoundToggle />
            <ThemeToggle />
            <a
              className="btn resume"
              href={profile.resumeUrl}
              download="Ronit-Jain-Resume.pdf"
            >
              Resume <Download size={16} />
            </a>
          </div>
          <MobileMenu>{links}</MobileMenu>
        </div>
      </header>
      <World />
      <main className="wrap">
        <section className="intro" id="intro" tabIndex={-1}>
          <p>
            At <a href="#experience">Gnani.ai</a>, I build voice agents for
            telecom and finance. I expanded a collections agent to{" "}
            <b>seven languages</b>. I work directly with clients to debug calls
            in production.
          </p>
          <div>
            <div className="actions">
              <a className="btn primary" href="#projects">
                See my work <ArrowDown size={18} />
              </a>
              <a className="btn" href={"mailto:" + socials.email}>
                Email me <Mail size={18} />
              </a>
            </div>
            <Socials />
          </div>
        </section>
        <nav className="highlights" aria-label="Career highlights">
          <a href="#experience">
            <strong>7 languages</strong>Production voice agent{" "}
            <ArrowUpRight size={17} />
          </a>
          <a href="#conversa">
            <strong>77% → 86%</strong>Pass rate over 880 simulated calls{" "}
            <ArrowUpRight size={17} />
          </a>
          <a href="#testing">
            <strong>80% less</strong>Manual testing effort at 100x{" "}
            <ArrowUpRight size={17} />
          </a>
        </nav>
        <section id="projects">
          <h2>Selected projects</h2>
          <article className="feature" id="conversa">
            <div>
              <small>
                {conversa.name} · {conversa.year} · Personal project
              </small>
              <h3>How I cut failed calls by 40% in simulation</h3>
              <p>
                I built a Hinglish voice agent and used simulated callers to
                find where conversations broke down.
              </p>
              <div className="score">
                <strong>77% → 86%</strong>Pass rate across 880 simulated calls
              </div>
              <h4>Testing prompt changes</h4>
              <p>
                GPT-4.1 drafted fixes from failed calls. I accepted a change
                only when it passed more scenarios and kept every previously
                passing scenario intact.
              </p>
              <h4>When prompt changes stopped helping</h4>
              <p>
                I logged each turn, recorded stereo audio and measured latency
                at each stage. I traced the remaining failures to when the agent
                took its turn, so I built a GPU fine-tuning kit for the turn
                model.
              </p>
              <details>
                <summary>Voice pipeline and stack</summary>
                <p>
                  Pipecat connects Deepgram speech recognition to GPT-4.1 mini
                  and Azure speech synthesis. I used FastAPI and MongoDB for the
                  backend.
                </p>
              </details>
            </div>
            <PromptTest />
          </article>
          <article className="feature clip-feature" id="clippy">
            <div>
              <small>Chrome extension · Dec 2026</small>
              <h3>{clippy.name}</h3>
              <strong>{clippy.subtitle}</strong>
              <p>{clippy.summary}</p>
              <p>{clippy.details}</p>
              <a
                className="btn primary"
                href={clippy.github}
                target="_blank"
                rel="noopener"
              >
                Code and installation <ArrowUpRight size={17} />
              </a>
            </div>
            <ClippyDemo />
          </article>
          <div className="cards">
            {projects.map((p) => (
              <article key={p.name}>
                <div className="cover">
                  <ProjectToy name={p.name} />
                </div>
                <div className="inner">
                  <small>{p.year}</small>
                  <h3>{p.name}</h3>
                  <strong>{p.subtitle}</strong>
                  <p>{p.summary}</p>
                  <div className="tags">
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <details>
                    <summary>Build notes</summary>
                    <p>{p.details}</p>
                  </details>
                  {p.live && (
                    <div className="links">
                      <a href={p.live}>
                        Live demo <ArrowUpRight size={16} />
                      </a>
                      <a href={p.github}>
                        GitHub <ArrowUpRight size={16} />
                      </a>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="experience">
          <h2>Experience</h2>
          {experience.map((e) => (
            <article
              className="job"
              key={e.org}
              id={e.org === "100x" ? "testing" : undefined}
            >
              <div>
                <h3>{e.label ?? e.org}</h3>
                <small>
                  {e.note && `${e.note} · `}
                  {e.period} · {e.location}
                </small>
                <strong>{e.role}</strong>
                {e.bullets.map((b) => (
                  <p key={b}>{b}</p>
                ))}
              </div>
              <div className="toy">
                <JobToy org={e.org} />
              </div>
            </article>
          ))}
        </section>
        <section id="about">
          <h2>About me</h2>
          <div className="row">
            <div>
              <h3>Education</h3>
              <p>
                BITS Pilani, K K Birla Goa Campus
                <br />
                B.E. Electronics &amp; Instrumentation Engineering
              </p>
              <small>Oct 2022 – Jul 2026</small>
              <p>
                I write about AI, startups and software development for 4,000+
                followers on <a href={socials.linkedin}>LinkedIn</a>.
              </p>
            </div>
            <div id="skills">
              <h3>Technical skills</h3>
              {Object.entries(skills).map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b>
                  <br />
                  {v}
                </p>
              ))}
            </div>
          </div>
        </section>
        <section id="contact">
          <h2>Get in touch</h2>
          <p>
            Hiring for voice AI, backend or forward deployed engineering? I’d
            love to hear what your team is building.
          </p>
          <div className="email">
            <a href={"mailto:" + socials.email}>{socials.email}</a>
            <CopyEmailButton email={socials.email} />
          </div>
          <p>
            Or talk to my AI clone, free in your browser, at the phone booth on{" "}
            <a className="tel" href="#top">
              the map
            </a>
            . You can also call{" "}
            <a className="tel" href={"tel:" + voiceLine.tel}>
              {voiceLine.label}
            </a>
            . {voiceLine.phoneNote}
          </p>
          <Socials />
        </section>
      </main>
      <footer className="wrap">
        <a href={profile.sourceUrl}>
          View source <GithubIcon />
        </a>
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </>
  );
}
