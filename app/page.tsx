import Link from 'next/link';
import { Hero } from '@/components/home/hero';
import { FocusLoop } from '@/components/home/focus-loop';
import { Reveal } from '@/components/motion/reveal';
import { RoleTimeline } from '@/components/role-timeline';
import { VoiceAgent } from '@/components/home/voice-agent';
import { ProjectCard } from '@/components/project-card';
import { PostRow } from '@/components/post-row';
import { education, experience, profile, recognition, toolbox } from '@/lib/site';
import { blogs, projects } from '@/public/constants';

function SectionHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <Reveal className="mb-12 max-w-[40rem]">
      <h2 className="font-serif text-4xl leading-[1.1] tracking-[-0.012em] text-paper lg:text-[2.75rem]">{title}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-mist">{lead}</p>}
    </Reveal>
  );
}

function Focus() {
  return (
    <section className="mx-auto max-w-shell px-5 py-24 sm:px-8 lg:py-32">
      <SectionHeading
        title="What I work on"
        lead="Five parts of one loop. An agent acts in an environment, a harness runs it, evaluation scores what happened, and human feedback decides what the next round of training should reward."
      />

      <FocusLoop />
    </section>
  );
}

function Experience() {
  return (
    <section className="border-t border-rule">
      <div className="mx-auto max-w-shell px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading title="Experience" />

        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-20">
          <RoleTimeline roles={experience} />

          <aside className="space-y-10 text-[0.95rem]">
            <Reveal>
              <h3 className="font-serif text-2xl tracking-[-0.01em] text-paper">Tools</h3>
              <dl className="mt-4 space-y-4">
                {toolbox.map((set) => (
                  <div key={set.group}>
                    <dt className="text-paper">{set.group}</dt>
                    <dd className="mt-1 leading-relaxed text-mist">{set.tools.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={0.1}>
              <h3 className="font-serif text-2xl tracking-[-0.01em] text-paper">Education</h3>
              <ul className="mt-4 space-y-4">
                {[...education, ...recognition].map((item) => (
                  <li key={item.title}>
                    <p className="text-paper">{item.title}</p>
                    <p className="mt-1 text-mist">
                      {item.place}, {item.period}
                    </p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  const [first, ...rest] = projects;
  return (
    <section className="border-t border-rule">
      <div className="mx-auto max-w-shell px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading title="Projects" />
        <div className="space-y-16">
          <Reveal>
            <ProjectCard project={first} featured />
          </Reveal>
          <div className="grid gap-x-12 gap-y-16 md:grid-cols-2">
            {rest.slice(0, 2).map((project, i) => (
              <Reveal key={project.title} delay={i * 0.1}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mt-14">
          <Link href="/projects" className="btn btn-quiet">
            See all {projects.length} projects
          </Link>
        </p>
      </div>
    </section>
  );
}

function Writing() {
  return (
    <section className="border-t border-rule">
      <div className="mx-auto max-w-shell px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading title="Writing" />
        <ul className="border-b border-rule">
          {blogs.slice(0, 3).map((post, i) => (
            <PostRow key={post.title} post={post} index={i} />
          ))}
        </ul>
        <p className="mt-10">
          <Link href="/blog" className="btn btn-quiet">
            Read all {blogs.length} posts
          </Link>
        </p>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="border-t border-rule">
      <div className="mx-auto grid max-w-shell gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <Reveal>
          <h2 className="font-serif text-4xl leading-[1.1] tracking-[-0.012em] text-paper lg:text-[2.75rem]">
            Working on agents, environments or evals? I&apos;d like to hear about it.
          </h2>
          <p className="mt-8 font-serif text-2xl sm:text-3xl">
            <a className="text-link break-words text-reward decoration-reward/40" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </p>
          <p className="mt-8">
            <Link href="/contact" className="btn btn-quiet">
              Send a message
            </Link>
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <h3 className="font-serif text-2xl tracking-[-0.01em] text-paper">Or ask my voice agent</h3>
          <p className="mb-6 mt-3 max-w-[30rem] leading-relaxed text-mist">
            It answers questions about my background and projects out loud. It will ask to use your microphone.
          </p>
          <VoiceAgent />
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Focus />
      <Experience />
      <Projects />
      <Writing />
      <Closing />
    </>
  );
}
