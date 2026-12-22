import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Mail,
  Download,
  Menu,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/icons";
import { PromptTest } from "@/components/PromptTest";
import { Workstation } from "@/components/Workstation";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import {
  nav,
  profile,
  projects,
  conversa,
  socials,
  experience,
  skills,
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

function Cover({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 520 210"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      {name === "PageLead" ? (
        <g strokeWidth="2.5">
          <rect
            x="112"
            y="30"
            width="220"
            height="150"
            rx="12"
            fill="#fffbed"
          />
          <path d="M112 60h220M136 88h130M136 110h160M136 132h100" />
          <path
            fill="#22221f"
            d="M270 92h130a12 12 0 0 1 12 12v52a12 12 0 0 1-12 12h-18v24l-30-24h-82a12 12 0 0 1-12-12v-52a12 12 0 0 1 12-12Z"
          />
          <path
            stroke="#fffaed"
            strokeWidth="11"
            strokeLinecap="round"
            d="M303 130h.1M335 130h.1M367 130h.1"
          />
        </g>
      ) : name === "JustExecute" ? (
        [0, 1, 2].map((i) => (
          <g
            key={i}
            transform={`translate(260 ${137 - i * 36})`}
            strokeWidth="2.5"
          >
            <path fill="#22221f" d="M-105 0v11L0 62l105 -51V0Z" />
            <path
              fill={i === 2 ? "#fffaed" : "#c2b6fb"}
              d="M-105 0L0 -51L105 0L0 51Z"
            />
            {i === 2 && (
              <path strokeWidth="6" d="M-30 14L30 -14M-10 -14h40v20" />
            )}
          </g>
        ))
      ) : (
        <g transform="translate(260 105)" strokeWidth="2.5">
          {[-24, 0, 24].map((i) => (
            <rect
              key={i}
              transform={`rotate(${i})`}
              x="-60"
              y="-70"
              width="120"
              height="140"
              rx="10"
              fill="#fffbed"
            />
          ))}
          <circle r="34" fill="#b6d3ad" />
          <path strokeWidth="6" d="M-18 0l13 13 23 -26" />
        </g>
      )}
    </svg>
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
          <a
            className="btn resume"
            href={profile.resumeUrl}
            download="Ronit-Jain-Resume.pdf"
          >
            Resume <Download size={16} />
          </a>
          <details className="mobile">
            <summary aria-label="Navigation">
              <Menu />
            </summary>
            <nav>{links}</nav>
          </details>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <div>
            <div className="location">
              <i />
              Bengaluru, India
            </div>
            <h1>
              Ronit Jain<span>.</span>
            </h1>
            <h2>{profile.role} · Voice AI</h2>
            <p>
              At <a href="#experience">Gnani.ai</a>, I build voice agents for
              telecom and finance. I expanded a collections agent to{" "}
              <b>seven languages</b>. I work directly with clients to debug
              calls in production.
            </p>
            <div className="actions">
              <a className="btn primary" href="#projects">
                Explore my work <ArrowDown size={18} />
              </a>
              <a className="btn" href={"mailto:" + socials.email}>
                Email me <Mail size={18} />
              </a>
            </div>
            <Socials />
          </div>
          <Workstation />
        </section>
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
          <div className="cards">
            {projects.map((p) => (
              <article key={p.name}>
                <div className="cover">
                  <Cover name={p.name} />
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
            <article className="row" key={e.org}>
              <div>
                <h3>{e.org}</h3>
                <small>
                  {e.period}
                  <br />
                  {e.location}
                </small>
              </div>
              <div>
                <strong>{e.role}</strong>
                {e.bullets.map((b) => (
                  <p key={b}>{b}</p>
                ))}
                {e.org === "GSoC '25 (IHR)" && (
                  <div className="links">
                    <a href="https://github.com/InternetHealthReport/iyp-browser/pull/8">
                      Node expansion PR <ArrowUpRight size={16} />
                    </a>
                    <a href="https://github.com/InternetHealthReport/iyp-browser/pull/10">
                      Rendering fix PR <ArrowUpRight size={16} />
                    </a>
                  </div>
                )}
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
