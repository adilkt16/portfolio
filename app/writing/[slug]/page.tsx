import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostBody from '@/components/PostBody';
import ReadingThemeToggle from '@/components/ReadingThemeToggle';
import { getAllPosts, getPostBySlug, parseMarkdownBlocks } from '@/lib/writing';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: 'Writing | ADIL K T' };
  }

  return {
    title: `${post.title} | ADIL K T`,
    description: post.subtitle || `Writing by ADIL K T — ${post.formattedDate}`,
    robots: {
      index: false,
      follow: false,
      noarchive: true,
      nosnippet: true,
      nocache: true,
      noimageindex: true,
      googleBot: {
        index: false,
        follow: false,
        noarchive: true,
        nosnippet: true,
        noimageindex: true,
      },
    },
    other: {
      robots: 'noai, noimageai',
      bingbot: 'noindex, nofollow, noarchive, nosnippet',
    },
  };
}

export default async function WritingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const blocks = parseMarkdownBlocks(post.content);

  return (
    <div className="writing-surface min-h-screen">
      <div className="mx-auto max-w-[68ch] px-6 py-10 sm:px-10 sm:py-16 lg:py-20">
        <nav
          className="mb-14 flex items-center justify-between gap-4 sm:mb-20"
          aria-label="Reading navigation"
        >
          <Link
            href="/#writing"
            className="inline-flex items-center gap-1.5 font-sans text-xs tracking-wide transition-colors hover:text-[var(--paper-heading)] focus-visible:outline-none focus-visible:underline underline-offset-4"
            style={{ color: 'var(--paper-link)' }}
          >
            <span aria-hidden="true">&larr;</span>
            <span>Writing</span>
          </Link>
          <ReadingThemeToggle />
        </nav>

        <article>
          <header className="mb-10 sm:mb-12">
            <time
              dateTime={post.date}
              className="block font-sans text-xs tabular-nums tracking-wide"
              style={{ color: 'var(--paper-quiet)' }}
            >
              {post.formattedDate}
            </time>
            <h1
              className="mt-3 font-serif text-[2rem] font-normal leading-[1.15] tracking-[-0.02em] sm:text-[2.6rem]"
              style={{ color: 'var(--paper-heading)', textWrap: 'balance' }}
            >
              {post.title}
            </h1>
            {post.subtitle && (
              <p
                className="mt-4 font-serif text-[1.15rem] italic leading-snug sm:text-[1.25rem]"
                style={{ color: 'var(--paper-muted)' }}
              >
                {post.subtitle}
              </p>
            )}
          </header>

          <PostBody blocks={blocks} />
        </article>
      </div>
    </div>
  );
}

