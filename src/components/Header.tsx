import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function Header({ user, authLoading, onSignIn, onSignOut }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstName = user?.displayName?.split(' ')[0] || 'Traveler';

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#090B0E]/75 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          className="font-display text-lg font-semibold tracking-tight text-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
        >
          Chongqing ’27
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C8CCD4]"
        >
          <a
            href="#takeoff"
            className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#E85D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
          >
            Takeoff
          </a>
          <a
            href="#mandarin"
            className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#E85D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
          >
            Mandarin
          </a>
          <a
            href="#facts-china"
            className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#E85D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
          >
            China
          </a>
          <a
            href="#facts-chongqing"
            className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#E85D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
          >
            Chongqing
          </a>
          <a
            href="#activities"
            className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#E85D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
          >
            Activities
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              title="Sign out"
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-medium text-[#F5F3EF] bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
            >
              {firstName} · Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#E85D3F] hover:bg-[#d54e31] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {authLoading ? 'Connecting...' : 'Sync with Google'}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F3EF] hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0D1015]/95 backdrop-blur-lg px-6 py-5 space-y-4">
          <nav className="flex flex-col gap-3 text-base font-medium text-[#E4E1DB]">
            <a
              href="#takeoff"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#E85D3F] transition-colors"
            >
              Takeoff
            </a>
            <a
              href="#mandarin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#E85D3F] transition-colors"
            >
              Mandarin
            </a>
            <a
              href="#facts-china"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#E85D3F] transition-colors"
            >
              China
            </a>
            <a
              href="#facts-chongqing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#E85D3F] transition-colors"
            >
              Chongqing
            </a>
            <a
              href="#activities"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#E85D3F] transition-colors"
            >
              Activities
            </a>
          </nav>
          <div className="pt-2 border-t border-white/10">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#F5F3EF] bg-white/10 rounded-lg cursor-pointer"
              >
                {firstName} · Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#E85D3F] rounded-lg cursor-pointer"
              >
                Sync with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
