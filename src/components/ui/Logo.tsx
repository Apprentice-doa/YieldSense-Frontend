'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';

interface LogoProps {
  tone?: 'light' | 'dark';
  href?: string;
  className?: string;
  showWordmark?: boolean;
}

/** A sprouting seed inside a sun disc — growth under the African sun. */
export default function Logo({
  tone = 'light',
  href = '/',
  className,
  showWordmark = true,
}: LogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <circle cx="17" cy="17" r="16" fill="#C8522A" />
        <circle cx="17" cy="17" r="16" fill="url(#logo-glow)" />
        <path
          d="M17 26V14"
          stroke="#FFF6E5"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M17 17c-4.2 0-6.4-2-6.6-5.6 3.8-.4 6.2 1.6 6.6 5.6Z"
          fill="#2D6A4F"
        />
        <path
          d="M17 14c4-.3 6-2.4 5.9-6-3.7.1-5.8 2.1-5.9 6Z"
          fill="#52A07A"
        />
        <circle cx="17" cy="27.5" r="1.6" fill="#FFD166" />
        <defs>
          <linearGradient id="logo-glow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4A261" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C8522A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <span
          className={cn(
            'font-heading text-lg font-extrabold tracking-tight',
            tone === 'dark' ? 'text-white' : 'text-ink',
          )}
        >
          Yield<span className="text-soil">Sense</span>
        </span>
      )}
      <span className="sr-only">{APP_NAME}</span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="rounded-lg" aria-label={`${APP_NAME} home`}>
      {content}
    </Link>
  );
}
