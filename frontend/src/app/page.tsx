import Link from "next/link";
import { FiArrowRight, FiUsers, FiBookOpen } from "react-icons/fi";
import Navigation from "@/components/Navigation";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section - Deep Green with texture */}
      <section className="relative min-h-screen flex flex-col overflow-hidden" style={{ backgroundColor: '#166534' }}>
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Navbar - Centered pill */}
        <Navigation />

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Main Headline */}
            <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
              Master What Works{" "}
              <br />
              in{" "}
              <span className="inline-block bg-white/20 backdrop-blur-sm px-4 py-1 rounded-2xl">
                Schools.
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-white/90 text-lg md:text-xl">
              Your ultimate companion on the road to a{" "}
              <Link href="#" className="underline hover:text-white transition-colors">
                5.0 CGPA.
              </Link>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="#explore"
                className="inline-flex items-center gap-2 bg-white px-8 py-3 rounded-full font-medium hover:bg-white/95 transition-all shadow-lg"
                style={{ color: '#166534' }}
              >
                <FiBookOpen className="w-5 h-5" />
                Explore Courses
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 text-white px-8 py-3 rounded-full font-medium transition-all shadow-lg"
                style={{ backgroundColor: '#16A34A' }}
              >
                Start Learning Free
                <FiArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Search Card */}
        <div className="relative z-10 px-4 pb-16">
          <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-2xl p-6 md:p-8 -mb-16">
            {/* Community Badge */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
              <FiUsers className="w-5 h-5" style={{ color: '#166534' }} />
              <span className="font-medium">COMMUNITY</span>
              <span className="font-bold" style={{ color: '#166534' }}>25k+ Active</span>
            </div>

            {/* Search Bar with Categories */}
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 mb-4">
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                  Exam Prep
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                  University
                </button>
              </div>

              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search your school materials..."
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <button className="bg-secondary text-white px-8 py-4 rounded-2xl font-medium hover:bg-secondary/90 transition-all shadow-lg flex items-center gap-2 whitespace-nowrap">
                  Find Now
                  <FiArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content sections would continue below the hero */}
      <section className="py-24 bg-background-secondary">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-text">
              Everything You Need to Excel at CUIB
            </h2>
            <p className="text-text-muted text-lg max-w-2xl mx-auto">
              Access past questions, reference materials, student guides, and document scanning — all in one place.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
