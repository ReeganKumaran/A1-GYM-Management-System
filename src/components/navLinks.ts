export interface NavLink {
  href: string;
  label: string;
  icon: string;
}

const adminLinks: NavLink[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/admin/members", label: "Members", icon: "👥" },
  { href: "/admin/bills", label: "Bills", icon: "💰" },
  { href: "/admin/packages", label: "Packages", icon: "📦" },
  { href: "/admin/notifications", label: "Notifications", icon: "🔔" },
  { href: "/admin/reports", label: "Reports", icon: "📈" },
  { href: "/admin/supplements", label: "Supplements", icon: "💊" },
  { href: "/admin/diet", label: "Diet", icon: "🥗" },
];

const memberLinks: NavLink[] = [
  { href: "/member/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/member/bills", label: "Bills", icon: "💰" },
  { href: "/member/notifications", label: "Notifications", icon: "🔔" },
];

const userLinks: NavLink[] = [
  { href: "/user/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/user/details", label: "Details", icon: "📋" },
  { href: "/user/search", label: "Search", icon: "🔍" },
  { href: "/user/notifications", label: "Notifications", icon: "🔔" },
];

export function getLinksForRole(role?: string): NavLink[] {
  switch (role) {
    case "admin":
      return adminLinks;
    case "member":
      return memberLinks;
    default:
      return userLinks;
  }
}

export function getHomeForRole(role?: string): string {
  return getLinksForRole(role)[0].href;
}

/**
 * Links for the section being viewed (/admin, /member or /user). Middleware only
 * lets a role into its own section, so this is right even before the session has
 * loaded and avoids briefly showing another role's menu.
 */
export function getLinksForPath(pathname: string | null): NavLink[] {
  return getLinksForRole(pathname?.split("/")[1]);
}

/** A link is active on its own page and on nested pages (e.g. /admin/members/123). */
export function isLinkActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
