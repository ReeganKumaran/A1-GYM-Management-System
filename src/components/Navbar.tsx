"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { getLinksForPath, isLinkActive } from "./navLinks";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = session?.user?.role;
  const links = getLinksForPath(pathname);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = () => signOut({ callbackUrl: "/auth/login" });

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800 shadow-lg"
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={links[0].href}
            className="flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <span className="text-2xl font-extrabold text-orange-500 tracking-tight">
              A1 GYM
            </span>
          </Link>

          {/* Right section (desktop) - page links live in the sidebar */}
          <div className="hidden md:flex items-center gap-4">
            {session?.user && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-300">{session.user.name}</span>
                {role && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                    {role.toUpperCase()}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-md text-sm font-medium bg-orange-500 text-gray-950 hover:bg-orange-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <span className="text-xl" aria-hidden="true">
              {mobileOpen ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-gray-800 bg-gray-900">
          <div className="px-4 py-3 space-y-1">
            {links.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                    active
                      ? "bg-orange-500/15 text-orange-400"
                      : "text-gray-300 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  <span aria-hidden="true">{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 mt-3 border-t border-gray-800">
              {session?.user && (
                <div className="flex items-center gap-3 px-3 py-2">
                  <span className="text-sm text-gray-300">{session.user.name}</span>
                  {role && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                      {role.toUpperCase()}
                    </span>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full mt-2 px-4 py-2 rounded-md text-sm font-medium bg-orange-500 text-gray-950 hover:bg-orange-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
