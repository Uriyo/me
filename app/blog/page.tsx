import type { Metadata } from 'next';
import { PageHeader, PageShell } from '@/components/page-header';
import { PostRow } from '@/components/post-row';
import { blogs } from '@/public/constants';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on AI tooling, infrastructure and how the web works underneath.',
};

export default function BlogPage() {
  return (
    <PageShell>
      <PageHeader title="Writing" lead="Notes on AI tooling, infrastructure and how the web works underneath." />
      <ul className="border-b border-rule">
        {blogs.map((post, i) => (
          <PostRow key={post.title} post={post} index={i} />
        ))}
      </ul>
    </PageShell>
  );
}
