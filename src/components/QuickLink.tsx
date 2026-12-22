import Link from "next/link";

interface QuickLinkProps {
  href: string;
  icon: string;
  title: string;
  description: string;
}

export default function QuickLink({ href, icon, title, description }: QuickLinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-xl border border-gray-800 bg-gray-900/60 p-5 hover:border-orange-500/40 transition-colors group"
    >
      <span className="text-3xl" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="font-semibold text-white group-hover:text-orange-400 transition-colors">
          {title}
        </p>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
    </Link>
  );
}
