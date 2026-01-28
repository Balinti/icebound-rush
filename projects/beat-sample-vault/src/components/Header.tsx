'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GoogleAuth from './GoogleAuth';
import { useAuth } from '@/lib/authContext';

export default function Header() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navLinks = [
    { href: '/app', label: 'Studio' },
    { href: '/pricing', label: 'Pricing' },
  ];

  const userLinks = user
    ? [
        { href: '/exports', label: 'My Exports' },
        { href: '/account', label: 'Account' },
      ]
    : [];

  const allLinks = [...navLinks, ...userLinks];

  return (
    <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                  />
                </svg>
              </div>
              <span className="font-bold text-lg hidden sm:inline">Beat Sample Vault</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {allLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <GoogleAuth />
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="md:hidden flex items-center gap-4 pb-3 overflow-x-auto">
          {allLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium whitespace-nowrap transition-colors ${
                pathname === link.href
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
