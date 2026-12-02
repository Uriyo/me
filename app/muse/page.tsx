'use client';

import InfiniteMenu from '@/components/ui/InfiniteMenu';
import { PageHeader, PageShell } from '@/components/page-header';
import { items } from '@/public/constants';

export default function PhotosPage() {
  return (
    <PageShell>
      <PageHeader title="Photos" lead="Places I have been, away from the keyboard. Drag the globe to look around." />
      <div className="relative h-[600px] overflow-hidden rounded-sm border border-rule">
        <InfiniteMenu items={items} />
      </div>
    </PageShell>
  );
}
