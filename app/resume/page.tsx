import type { Metadata } from 'next';
import { PageHeader, PageShell } from '@/components/page-header';
import { RoleTimeline } from '@/components/role-timeline';
import { education, experience, recognition, toolbox } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Résumé',
  description: 'Work experience, education and tools.',
};

function Entries({ items }: { items: { title: string; place: string; period: string }[] }) {
  return (
    <ul className="space-y-6">
      {items.map((item) => (
        <li key={item.title} className="grid gap-x-8 gap-y-1 md:grid-cols-[10.5rem_minmax(0,1fr)]">
          <p className="text-[0.95rem] tabular-nums text-mist">{item.period}</p>
          <div>
            <p className="font-serif text-xl text-paper">{item.title}</p>
            <p className="mt-1 text-mist">{item.place}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ResumePage() {
  return (
    <PageShell>
      <PageHeader title="Résumé" />
      <p className="-mt-4 mb-16">
        <a className="btn btn-solid" href="/resume.pdf" download="Kushagra_Resume.pdf">
          Download résumé (PDF)
        </a>
      </p>

      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-20">
        <div className="space-y-20">
          <section>
            <h2 className="mb-10 font-serif text-4xl tracking-[-0.012em] text-paper">Experience</h2>
            <RoleTimeline roles={experience} />
          </section>

          <section>
            <h2 className="mb-10 font-serif text-4xl tracking-[-0.012em] text-paper">Education</h2>
            <Entries items={education} />
          </section>

          <section>
            <h2 className="mb-10 font-serif text-4xl tracking-[-0.012em] text-paper">Certifications and hackathons</h2>
            <Entries items={recognition} />
          </section>
        </div>

        <aside className="text-[0.95rem] lg:sticky lg:top-28 lg:h-fit">
          <h2 className="font-serif text-2xl tracking-[-0.01em] text-paper">Tools</h2>
          <dl className="mt-4 space-y-4">
            {toolbox.map((set) => (
              <div key={set.group}>
                <dt className="text-paper">{set.group}</dt>
                <dd className="mt-1 leading-relaxed text-mist">{set.tools.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </PageShell>
  );
}
