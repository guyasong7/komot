"use client";

import Link from "next/link";
import { FiPlus } from "react-icons/fi";

export default function Navigation() {
  return (
    <nav className="relative z-10 flex justify-center pt-8 px-4">
      <div className="bg-white rounded-full shadow-lg px-6 py-3 flex items-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">K</span>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link href="#courses" className="hover:text-primary transition-colors">
            COURSES
          </Link>
          <Link href="#blog" className="hover:text-primary transition-colors">
            BLOG
          </Link>
          <Link href="#about" className="hover:text-primary transition-colors">
            ABOUT
          </Link>
        </div>

        {/* Sign In Button */}
        <Link
          href="/auth/login"
          className="bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          SIGN IN
        </Link>

        {/* Plus Icon */}
        <button
          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
          aria-label="More options"
        >
          <FiPlus className="w-5 h-5 text-gray-600" />
        </button>
      </div>
    </nav>
  );
}
