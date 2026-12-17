'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

// Ad code belongs only on screens with substantial original editorial
// content: the homepage, the guides, category guides with hand-written
// editorial, and the About page. It is deliberately NOT loaded on short
// game listings, directory/search/navigation screens, the contact form,
// or legal pages — Google's publisher policies do not allow ads on
// low-value, replicated, or purely navigational screens, and loading the
// code there is what makes a directory look auto-generated in review.
const EDITORIAL_CATEGORIES = new Set([
  'action', 'adventure', 'arcade', 'board', 'card', 'casual', 'puzzle',
  'racing', 'simulation', 'sports', 'strategy', 'word',
]);

function isEditorialScreen(pathname) {
  if (!pathname) return false;
  if (pathname === '/' || pathname === '/about') return true;
  if (pathname === '/guides' || pathname.startsWith('/guides/')) return true;
  if (pathname.startsWith('/category/')) {
    return EDITORIAL_CATEGORIES.has(pathname.slice('/category/'.length));
  }
  return false;
}

export default function AdSenseScript() {
  const pathname = usePathname();
  if (!isEditorialScreen(pathname)) return null;
  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9289475005617693"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
