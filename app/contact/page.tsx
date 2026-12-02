import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact-form';
import { PageHeader, PageShell } from '@/components/page-header';
import { profile, socials } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: profile.availability,
};

export default function ContactPage() {
  return (
    <PageShell>
      <PageHeader title="Let's build something" lead={profile.availability} />

      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-24">
        <dl className="space-y-8 text-lg">
          <div>
            <dt className="text-[0.95rem] text-mist">Email</dt>
            <dd className="mt-1 font-serif text-2xl sm:text-3xl">
              <a className="text-link break-words text-reward decoration-reward/40" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[0.95rem] text-mist">Based in</dt>
            <dd className="mt-1 text-paper">{profile.location}</dd>
          </div>
          <div>
            <dt className="text-[0.95rem] text-mist">Elsewhere</dt>
            <dd className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((s) => (
                <a key={s.name} className="text-link text-paper" href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              ))}
            </dd>
          </div>
        </dl>

        <ContactForm />
      </div>
    </PageShell>
  );
}
