"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const footerLinks = [
  {
    section: "Product",
    items: [],
  },
  {
    section: "Resources",
    items: [
      { label: "Social", href: "https://githubmap.vercel.app" },
      { label: "Docs", href: "https://github.com/AladdinAGI/aladdin-contract" },
      { label: "Blog", href: "https://aladdinagi.substack.com" },
    ],
  },
  {
    section: "Legal",
    items: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms & Conditions", href: "#" },
    ],
  },
];

const socialLinks = [
  {
    name: "Twitter",
    href: "https://x.com/aladdinagi",
    icon: (
      <svg
        className="h-5 w-5"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "Telegram",
    href: "https://t.me/aladdinagi",
    icon: (
      <svg
        className="h-5 w-5"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    href: "https://github.com/AladdinAGI",
    icon: (
      <svg
        className="h-5 w-5"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: "Linktree",
    href: "https://linktr.ee/aladdinagi",
    icon: (
      <svg
        className="h-5 w-5"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  const [showProductMenu, setShowProductMenu] = useState(false);

  return (
    <footer className="w-full bg-white py-8 md:py-10">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <Link href="/" className="relative h-[7.5rem] w-full max-w-[98rem]">
            <Image
              src="/images/logo2.svg"
              alt="Aladdin"
              fill
              className="object-contain"
            />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="mb-8 hidden items-center justify-center gap-8 md:flex">
          <button
            type="button"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
            onClick={() => setShowProductMenu(!showProductMenu)}
          >
            Product
          </button>
          <Link
            href="https://githubmap.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Social
          </Link>
          <Link
            href="https://github.com/AladdinAGI/aladdin-contract"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Docs
          </Link>
          <Link
            href="https://aladdinagi.substack.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Blog
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-[#9ca3af] transition hover:opacity-70"
          >
            Privacy Policy
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-[#9ca3af] transition hover:opacity-70"
          >
            Terms & Conditions
          </Link>
        </div>

        {/* Mobile Navigation */}
        <div className="mb-8 flex flex-col items-center gap-4 md:hidden">
          <button
            type="button"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
            onClick={() => setShowProductMenu(!showProductMenu)}
          >
            Product
          </button>
          <Link
            href="https://githubmap.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Social
          </Link>
          <Link
            href="https://github.com/AladdinAGI/aladdin-contract"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Docs
          </Link>
          <Link
            href="https://aladdinagi.substack.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#1a1a1e] transition hover:opacity-70"
          >
            Blog
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-[#9ca3af] transition hover:opacity-70"
          >
            Privacy Policy
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-[#9ca3af] transition hover:opacity-70"
          >
            Terms & Conditions
          </Link>
        </div>

        {/* Copyright and Social Links */}
        <div className="flex flex-col items-center justify-center gap-4 md:flex-row md:gap-6">
          <div className="text-sm text-[#9ca3af]">
            © 2025 Aladdin AI Inc.
          </div>
          <div className="flex items-center gap-2">
            {socialLinks.map((social) => (
              <Link
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center text-[#9ca3af] transition hover:text-[#1a1a1e]"
                aria-label={social.name}
              >
                {social.icon}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
