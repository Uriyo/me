import type { Metadata } from 'next';
import { PageHeader, PageShell } from '@/components/page-header';
import { ProjectCard } from '@/components/project-card';
import { Reveal } from '@/components/motion/reveal';
import { projects } from '@/public/constants';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Products and platforms I have built, from LLM-based agents to full-stack web applications.',
};

export default function ProjectsPage() {
  const [first, ...rest] = projects;
  return (
    <PageShell>
      <PageHeader
        title="Projects"
        lead="Products and platforms I have built, from LLM-based agents to full-stack web applications."
      />
      <div className="space-y-20">
        <Reveal>
          <ProjectCard project={first} featured />
        </Reveal>
        <div className="grid gap-x-12 gap-y-20 md:grid-cols-2">
          {rest.map((project, i) => (
            <Reveal key={project.title} delay={(i % 2) * 0.1}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
