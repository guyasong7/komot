"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiFileText,
  FiBook,
  FiBell,
  FiUser,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";

const menuItems = [
  {
    icon: FiHome,
    label: "Overview",
    href: "/dashboard",
    description: "Welcome message, recent resources, quick actions and important announcements"
  },
  {
    icon: FiFileText,
    label: "Past Questions",
    href: "/dashboard/past-questions",
    description: "Search, preview and download examination papers"
  },
  {
    icon: FiBook,
    label: "Student Guides",
    href: "/dashboard/guides",
    description: "Tutorials for registration, fee receipts, results and other school platforms"
  },
  {
    icon: FiBell,
    label: "Academic Updates",
    href: "/dashboard/academic-updates",
    description: "Timetables, academic calendar, deadlines and announcements"
  },
  {
    icon: FiUser,
    label: "My Profile",
    href: "/dashboard/profile",
    description: "Student information, school, programme and level"
  },
  {
    icon: FiSettings,
    label: "Settings",
    href: "/dashboard/settings",
    description: "Password, notifications and account preferences"
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed left-0 top-0 h-screen w-64 flex flex-col"
      style={{ backgroundColor: '#166534' }}
    >
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: '#FFFFFF' }}
          >
            <span
              className="font-bold text-xl"
              style={{ color: '#166534' }}
            >
              K
            </span>
          </div>
          <span className="text-white font-semibold text-lg">KOMOT</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.8)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                    }
                  }}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 w-full cursor-pointer"
          style={{ color: 'rgba(255, 255, 255, 0.8)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
          }}
        >
          <FiLogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
