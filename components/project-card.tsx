import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Tilt } from '@/components/motion/tilt';
import type { Project } from '@/public/constants';

/**
 * One project. `featured` gives it the full row with the screenshot beside the
 * text; otherwise the screenshot sits on top.
 */
export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <article className={cn('grid content-start gap-6', featured && 'lg:grid-cols-12 lg:items-center lg:gap-12')}>
      <Tilt className={cn('relative overflow-hidden rounded-sm border border-rule bg-deep', featured && 'lg:col-span-7')}>
        <a href={project.demo} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="block">
          <Image
            src={project.image}
            alt=""
            width={1200}
            height={750}
            // The featured screenshot is the first large image on the page.
            loading={featured ? 'eager' : 'lazy'}
            className="h-auto w-full"
          />
        </a>
      </Tilt>

      <div className={cn(featured && 'lg:col-span-5')}>
        <h3 className={cn('font-serif tracking-[-0.01em] text-paper', featured ? 'text-4xl' : 'text-[1.75rem] leading-tight')}>
          {project.title}
        </h3>
        <p className="mt-3 max-w-[34rem] leading-relaxed text-mist">{project.description}</p>
        <p className="mt-3 text-sm text-mist/80">{project.tags.join(', ')}</p>

        {project.detailedDescription && (
          <details className="group mt-4">
            <summary className="text-link w-fit cursor-pointer list-none text-[0.95rem] text-paper [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Show what I did</span>
              <span className="hidden group-open:inline">Hide details</span>
            </summary>
            <ul className="mt-4 max-w-[34rem] list-disc space-y-2 pl-5 text-[0.95rem] leading-relaxed text-mist marker:text-rule">
              {project.detailedDescription.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </details>
        )}

        <p className="mt-5">
          <a className="text-link text-[0.95rem] text-paper" href={project.demo} target="_blank" rel="noopener noreferrer">
            Visit {project.title}
          </a>
        </p>
      </div>
    </article>
  );
}
