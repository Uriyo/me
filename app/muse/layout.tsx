import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Photos',
  description: 'Travel photographs from Sikkim, Shimla, Bengaluru and elsewhere in India.',
};

export default function PhotosLayout({ children }: { children: React.ReactNode }) {
  return children;
}
