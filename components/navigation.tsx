'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { navItems } from '@/public/constants';
import { profile } from '@/lib/site';

const links = navItems.filter((item) => item.path !== '/');

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200',
        scrolled || open ? 'border-rule bg-ink/90 backdrop-blur-md' : 'border-transparent'
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-shell items-center justify-between px-5 sm:px-8">
        <Link href="/" onClick={() => setOpen(false)} className="font-serif text-xl tracking-[-0.01em] text-paper">
          {profile.name}
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map(({ path, name }) => {
            const current = pathname === path || pathname === `${path}/`;
            return (
              <li key={path}>
                <Link
                  href={path}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'border-b py-1 text-[0.95rem] transition-colors',
                    current ? 'border-reward text-paper' : 'border-transparent text-mist hover:text-paper'
                  )}
                >
                  {name}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="btn btn-quiet h-9 px-3.5 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="border-t border-rule px-5 pb-4 pt-2 sm:px-8 md:hidden">
          {links.map(({ path, name }) => (
            <li key={path}>
              <Link
                href={path}
                aria-current={pathname === path ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className="block py-3 font-serif text-2xl text-paper"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
