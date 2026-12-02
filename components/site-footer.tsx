import { profile, socials } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-shell flex-col gap-6 px-5 py-10 text-[0.95rem] text-mist sm:px-8 md:flex-row md:items-center md:justify-between">
        <p>
          {profile.name}, {profile.location}
        </p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          <li>
            <a className="text-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </li>
          {socials.map((s) => (
            <li key={s.name}>
              <a className="text-link" href={s.href} target="_blank" rel="noopener noreferrer">
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
