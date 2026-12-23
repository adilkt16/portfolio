import { Fragment, ReactNode } from 'react';
import type { ContentBlock } from '@/lib/writing';

function isSafeHref(href: string): boolean {
  return (
    href.startsWith('https://') ||
    href.startsWith('http://') ||
    href.startsWith('mailto:') ||
    href.startsWith('/') ||
    href.startsWith('#')
  );
}

const INLINE_PATTERN =
  /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__|_[^_]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (!part) return null;

    if (part.startsWith('***') && part.endsWith('***') && part.length > 6) {
      return (
        <strong key={key}>
          <em>{part.slice(3, -3)}</em>
        </strong>
      );
    }

    if (
      ((part.startsWith('**') && part.endsWith('**')) ||
        (part.startsWith('__') && part.endsWith('__'))) &&
      part.length > 4
    ) {
      return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>;
    }

    if (
      ((part.startsWith('*') && part.endsWith('*')) ||
        (part.startsWith('_') && part.endsWith('_'))) &&
      part.length > 2
    ) {
      return <em key={key}>{renderInline(part.slice(1, -1), key)}</em>;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch && isSafeHref(linkMatch[2])) {
      const external = linkMatch[2].startsWith('http');
      return (
        <a
          key={key}
          href={linkMatch[2]}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer noopener' : undefined}
        >
          {linkMatch[1]}
        </a>
      );
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

export default function PostBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="essay-prose">
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        if (block.type === 'dinkus') {
          return (
            <div key={key} className="essay-dinkus" role="separator" aria-hidden="true">
              * * *
            </div>
          );
        }

        if (block.type === 'heading') {
          if (block.level === 2) {
            return <h2 key={key}>{renderInline(block.text, key)}</h2>;
          }
          if (block.level === 3) {
            return <h3 key={key}>{renderInline(block.text, key)}</h3>;
          }
          return <h4 key={key}>{renderInline(block.text, key)}</h4>;
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote key={key}>
              {block.paragraphs.map((paragraph, pIndex) => (
                <p key={`${key}-p-${pIndex}`}>
                  {renderInline(paragraph, `${key}-p-${pIndex}`)}
                </p>
              ))}
              {block.attribution && <footer>— {block.attribution}</footer>}
            </blockquote>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag key={key}>
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-li-${itemIndex}`}>
                  {renderInline(item, `${key}-li-${itemIndex}`)}
                </li>
              ))}
            </ListTag>
          );
        }

        return <p key={key}>{renderInline(block.text, key)}</p>;
      })}
    </div>
  );
}

