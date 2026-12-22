"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { getLinksForPath, isLinkActive } from "./navLinks";

/**
 * Desktop navigation. On small screens the same links are shown in the
 * Navbar's mobile menu instead.
 */
export default function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const role = session?.user?.role;
  const links = getLinksForPath(pathname);

  return (
    <aside
      aria-label="Sidebar"
      className="hidden md:block fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 bg-gray-900 border-r border-gray-800"
    >
      <div className="flex flex-col h-full py-4">
        <nav aria-label="Section navigation" className="flex-1 px-3 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = isLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  isActive
                    ? "bg-orange-500/15 text-orange-400 border-orange-500/30"
                    : "border-transparent text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                <span className="text-lg" aria-hidden="true">
                  {link.icon}
                </span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom user info */}
        {session?.user && (
          <div className="px-3 pt-4 mt-4 border-t border-gray-800">
            <div className="flex items-center gap-3 px-3 py-2">
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 text-sm font-bold"
              >
                {session.user.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{session.user.name}</p>
                <p className="text-xs text-gray-500 truncate">{role?.toUpperCase()}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
