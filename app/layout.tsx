import type { Metadata, Viewport } from 'next';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const display = Newsreader({ subsets: ['latin'], variable: '--f-display', style: ['normal', 'italic'] });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-body', weight: ['400', '500', '600'] });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono', weight: ['400', '500'] });

export const metadata: Metadata = {
  title: 'Pigeon Post',
  description: 'Write a journal entry, pick a template, and send it to yourself as a styled email.',
  icons: { icon: '/assets/logo.png' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Applies the saved theme before paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem('pigeon-post:theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

// Read env at request time so adding credentials on Vercel + redeploying turns the panel on.
export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body><Providers googleEnabled={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.AUTH_SECRET)}>{children}</Providers></body>
    </html>
  );
}
