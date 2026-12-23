import fs from 'fs';
import path from 'path';

export type PostKind = 'essay' | 'note';

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  year: string;
  formattedDate: string;
  subtitle?: string;
  kind: PostKind;
};

export type Post = PostMeta & {
  content: string;
};

export type ContentBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'blockquote'; paragraphs: string[]; attribution?: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'dinkus' };

const WRITING_DIR = path.join(process.cwd(), 'content', 'writing');

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string): { data: Record<string, string>; content: string } {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, content: normalized };
  }

  const endIndex = normalized.indexOf('\n---\n', 4);
  if (endIndex === -1) {
    return { data: {}, content: normalized };
  }

  const frontmatterBlock = normalized.slice(4, endIndex);
  const content = normalized.slice(endIndex + 5).trim();
  const data: Record<string, string> = {};

  for (const line of frontmatterBlock.split('\n')) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = stripQuotes(line.slice(colonIndex + 1));
    if (key) data[key] = value;
  }

  return { data, content };
}

function formatDate(isoDate: string): { year: string; formattedDate: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return { year: isoDate.slice(0, 4) || '', formattedDate: isoDate };
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month, day));

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);

  return { year: String(year), formattedDate };
}

function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function readPostFile(filename: string): Post {
  const slug = filename.replace(/\.md$/, '');
  const fullPath = path.join(WRITING_DIR, filename);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = parseFrontmatter(raw);

  const date = data.date || '2026-01-01';
  const { year, formattedDate } = formatDate(date);
  const kind: PostKind = data.kind === 'note' ? 'note' : 'essay';

  return {
    slug,
    title: data.title || slugToTitle(slug),
    date,
    year,
    formattedDate,
    subtitle: data.subtitle || undefined,
    kind,
    content,
  };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(WRITING_DIR)) {
    return [];
  }

  return fs
    .readdirSync(WRITING_DIR)
    .filter((file) => file.endsWith('.md') && !file.startsWith('_'))
    .map((file) => {
      const { content: _content, ...meta } = readPostFile(file);
      return meta;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function getPostBySlug(slug: string): Post | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) {
    return null;
  }

  const filename = `${slug}.md`;
  const fullPath = path.join(WRITING_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  return readPostFile(filename);
}

export function groupPostsByYear(posts: PostMeta[]): Array<{ year: string; posts: PostMeta[] }> {
  const groups = new Map<string, PostMeta[]>();
  for (const post of posts) {
    const existing = groups.get(post.year);
    if (existing) {
      existing.push(post);
    } else {
      groups.set(post.year, [post]);
    }
  }
  return Array.from(groups.entries()).map(([year, items]) => ({ year, posts: items }));
}

function isDinkus(line: string): boolean {
  const trimmed = line.trim();
  return /^(\*\s*){3,}$/.test(trimmed) || /^(-{3,})$/.test(trimmed);
}

export function parseMarkdownBlocks(markdown: string): ContentBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ContentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (isDinkus(trimmed)) {
      blocks.push({ type: 'dinkus' });
      i += 1;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const depth = headingMatch[1].length;
      const level: 2 | 3 | 4 = depth <= 2 ? 2 : depth === 3 ? 3 : 4;
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }

      const paragraphs: string[] = [];
      let buffer: string[] = [];
      for (const qLine of quoteLines) {
        if (!qLine.trim()) {
          if (buffer.length > 0) {
            paragraphs.push(buffer.join(' '));
            buffer = [];
          }
        } else {
          buffer.push(qLine.trim());
        }
      }
      if (buffer.length > 0) {
        paragraphs.push(buffer.join(' '));
      }

      let attribution: string | undefined;
      if (paragraphs.length > 1) {
        const last = paragraphs[paragraphs.length - 1];
        if (/^(—|--|-)\s+/.test(last)) {
          attribution = last.replace(/^(—|--|-)\s+/, '');
          paragraphs.pop();
        }
      } else if (paragraphs.length === 1) {
        const splitAttr = paragraphs[0].match(/^(.*)\s+(?:—|--)\s+([^—]+)$/);
        if (splitAttr && splitAttr[1].length > 12 && splitAttr[2].length < 48) {
          paragraphs[0] = splitAttr[1];
          attribution = splitAttr[2];
        }
      }

      if (paragraphs.length > 0) {
        blocks.push({ type: 'blockquote', paragraphs, attribution });
      }
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const itemRegex = ordered ? /^\d+\.\s+/ : /^[-*+]\s+/;
      const items: string[] = [];
      while (i < lines.length && itemRegex.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(itemRegex, ''));
        i += 1;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (
        !current ||
        isDinkus(current) ||
        /^#{1,4}\s+/.test(current) ||
        current.startsWith('>') ||
        /^[-*+]\s+/.test(current) ||
        /^\d+\.\s+/.test(current)
      ) {
        break;
      }
      paragraphLines.push(current);
      i += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
    }
  }

  return blocks;
}

