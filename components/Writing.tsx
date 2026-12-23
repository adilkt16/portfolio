import Link from 'next/link';
import { getAllPosts, groupPostsByYear } from '@/lib/writing';

export default function Writing() {
  const posts = getAllPosts();
  const grouped = groupPostsByYear(posts);

  return (
    <section id="writing" className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24">
      <div className="sticky top-0 z-20 -mx-6 mb-4 w-screen bg-background/75 px-6 py-5 backdrop-blur md:-mx-12 md:px-12 lg:sr-only lg:relative lg:top-auto lg:mx-auto lg:w-full lg:px-0 lg:py-0 lg:opacity-0">
        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground lg:sr-only">
          Writing
        </h2>
      </div>

      <div className="mb-6 hidden items-baseline justify-between lg:flex">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
          Writing
        </h2>
        <span className="font-serif text-sm italic text-foreground-accent">
          essays &amp; brief notes
        </span>
      </div>

      {grouped.length === 0 ? (
        <p className="font-serif text-base italic text-foreground-muted">
          No entries published yet.
        </p>
      ) : (
        <div>
          {grouped.map((group, groupIndex) => (
            <div
              key={group.year}
              className={`grid grid-cols-1 gap-3 py-5 sm:grid-cols-[72px_1fr] sm:gap-6 ${
                groupIndex === 0 ? 'pt-0' : 'border-t border-foreground-accent/15'
              }`}
            >
              <div className="pt-1 font-sans text-xs tabular-nums tracking-wide text-foreground-accent">
                {group.year}
              </div>
              <ul className="space-y-5">
                {group.posts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/writing/${post.slug}`}
                      rel="nofollow"
                      className="group block focus-visible:outline-none"
                    >
                      <span
                        className={`block transition-colors duration-200 group-hover:text-primary-light group-focus-visible:text-primary-light ${
                          post.kind === 'essay'
                            ? 'font-serif text-[21px] leading-snug tracking-[-0.01em] text-foreground'
                            : 'font-sans text-[15px] leading-snug text-foreground/85'
                        }`}
                      >
                        {post.title}
                      </span>
                      {post.subtitle && (
                        <span className="mt-1 block font-sans text-[13.5px] leading-relaxed text-foreground-muted/85">
                          {post.subtitle}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
