"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { WalletConnectButton } from "@/components/wallet-connect-button";

const navItems = [
  { href: "/", label: "Agent" },
  { href: "/jobs", label: "Jobs" },
  { href: "/wallet", label: "Wallet" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 z-40 w-full h-[70px] bg-gradient-to-r from-amber-50 via-indigo-100 to-amber-50 shadow-[0_10px_10px_0_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex h-full w-full max-w-[1568px] items-center justify-between px-11">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo.svg"
            alt="Aladdin"
            width={160}
            height={32}
            className="h-7 w-28 sm:h-8 sm:w-32 md:w-36 lg:w-40"
          />
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 transform items-center gap-8 rounded-full border border-gray-300 bg-gray-100 px-8 py-4 backdrop-blur-md md:flex">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === item.href
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-sm font-semibold transition duration-200 ${
                  isActive
                    ? "text-blue-600"
                    : "text-gray-800 hover:text-gray-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="inline-flex items-center justify-center p-2 text-gray-800 md:hidden"
            aria-label="Open navigation"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
              focusable="false"
            >
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </button>
          <WalletConnectButton className="shrink-0" />
        </div>
      </div>
    </header>
  );
}
