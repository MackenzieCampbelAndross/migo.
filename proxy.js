import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/send',
  '/scan',
  '/request',
  '/history',
  '/split',
  '/send-code',
  '/claim',
];

function isProtected(pathname) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

// Next.js 16 proxy convention. Auth & Supabase are disconnected, so pass requests through.
export async function proxy(request) {
  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/send/:path*',
    '/scan/:path*',
    '/request/:path*',
    '/history/:path*',
    '/split/:path*',
    '/send-code/:path*',
    '/claim/:path*',
  ],
};
