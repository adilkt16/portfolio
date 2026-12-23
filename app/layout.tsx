import type { Metadata } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const writingThemeInitScript = `(function(){try{var t=localStorage.getItem('writing-theme');document.documentElement.dataset.writingTheme=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.writingTheme='dark';}})();`;

export const metadata: Metadata = {
  title: 'Portfolio | Generalist | ADIL K T',
  description: 'Crafting a Life, not defined by a Single Identity or Career...',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: writingThemeInitScript }} />
      </head>
      <body className="leading-relaxed">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-background rounded"
        >
          Skip to Content
        </a>
        {children}
      </body>
    </html>
  );
}
