import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/motion/reveal';

export interface Post {
  title: string;
  description: string;
  image: string | StaticImageData;
  tags: string[];
  /** A path on this site ("/blog/react19") or a full URL to somewhere else. */
  demo: string;
}

/** One article in a list. The whole row is the link. `index` staggers the reveal. */
export function PostRow({ post, index = 0 }: { post: Post; index?: number }) {
  const rowClass = 'group grid gap-x-8 gap-y-4 py-7 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start';
  const onThisSite = post.demo.startsWith('/');
  const row = (
    <>
        <span className="block w-full max-w-[16rem] overflow-hidden rounded-sm border border-rule bg-deep sm:max-w-none">
          <Image
            src={post.image}
            alt=""
            width={320}
            height={200}
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
          />
        </span>
        <div>
          <h3 className="font-serif text-2xl leading-snug tracking-[-0.01em] text-paper underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-reward">
            {post.title.trim()}
          </h3>
          <p className="mt-2 max-w-[38rem] leading-relaxed text-mist">{post.description.trim()}</p>
          <p className="mt-2 text-sm text-mist/80">{post.tags.join(', ')}</p>
        </div>
    </>
  );

  return (
    <Reveal as="li" delay={Math.min(index, 4) * 0.07} className="border-t border-rule">
      {onThisSite ? (
        <Link href={post.demo} className={rowClass}>
          {row}
        </Link>
      ) : (
        <a href={post.demo} target="_blank" rel="noopener noreferrer" className={rowClass}>
          {row}
        </a>
      )}
    </Reveal>
  );
}
