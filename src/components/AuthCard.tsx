import Link from "next/link";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** Shared frame for the login and register pages. */
export default function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl p-6 sm:p-8">
          <div className="text-center mb-8">
            <Link
              href="/"
              className="inline-block text-2xl font-extrabold text-orange-500 tracking-tight mb-4"
            >
              A1 GYM
            </Link>
            <h1 className="text-3xl font-bold text-white">{title}</h1>
            <p className="text-gray-400 mt-2">{subtitle}</p>
          </div>

          {children}

          <p className="mt-6 text-center text-gray-400 text-sm">{footer}</p>
        </div>

        <p className="text-center text-gray-400 text-xs mt-6">
          Gym Management System &copy; {new Date().getFullYear()}
        </p>
      </div>
    </main>
  );
}
