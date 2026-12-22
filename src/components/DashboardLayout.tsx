"use client";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-orange-500 focus:text-gray-950"
      >
        Skip to content
      </a>
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main
          id="main-content"
          className="flex-1 min-w-0 md:ml-64 px-4 py-6 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)]"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
