import { Suspense } from "react";
import { Link } from "@/components/ui/link";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Blazing Fast
              </span>
              <br />
              E-commerce
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8">
              Built with Next.js 15, Convex, Clerk, Stripe, and the performance
              optimizations from NextFaster. Perfect scores. Instant navigation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/products"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-black font-bold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Shop Now
              </Link>
              <a
                href="https://github.com/mchurley/convex-nextfaster"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 font-semibold rounded-lg hover:bg-white/10 transition-colors"
              >
                View on GitHub →
              </a>
            </div>
          </div>
        </div>

        {/* Performance Badge */}
        <div className="absolute top-6 right-6 bg-green-500/20 border border-green-500/50 rounded-lg px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-400 font-mono text-sm">100/100 PageSpeed</span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Built for Speed & Scale
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Modern Tech Stack
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            The best tools for building performant, scalable e-commerce
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {techStack.map((tech) => (
              <div
                key={tech.name}
                className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-4xl mb-2">{tech.icon}</div>
                <span className="font-medium text-sm">{tech.name}</span>
                <span className="text-xs text-gray-500">{tech.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Build Something Fast?
          </h2>
          <p className="text-xl text-white/80 mb-8">
            Clone the template and start building your e-commerce store in
            minutes.
          </p>
          <code className="inline-block bg-black/30 px-6 py-3 rounded-lg font-mono text-sm mb-6">
            bunx create-next-app -e https://github.com/mchurley/convex-nextfaster
          </code>
        </div>
      </section>
    </main>
  );
}

const features = [
  {
    icon: "⚡",
    title: "Partial Prerendering",
    description:
      "Static shells served from the edge with dynamic content streamed in. Best of both worlds.",
  },
  {
    icon: "🔗",
    title: "Smart Link Prefetching",
    description:
      "IntersectionObserver-based prefetching and image preloading for instant navigation.",
  },
  {
    icon: "🔄",
    title: "Real-time Data",
    description:
      "Convex provides automatic real-time updates. Carts, orders, and inventory sync instantly.",
  },
  {
    icon: "🔐",
    title: "Clerk Authentication",
    description:
      "Beautiful, secure authentication with support for social logins and multi-factor auth.",
  },
  {
    icon: "💳",
    title: "Stripe Payments",
    description:
      "Secure checkout with Stripe. Supports subscriptions, one-time payments, and more.",
  },
  {
    icon: "📊",
    title: "Built-in Analytics",
    description:
      "PostHog analytics and Sentry error tracking configured out of the box.",
  },
];

const techStack = [
  { icon: "⚛️", name: "Next.js 15", role: "Framework" },
  { icon: "🔺", name: "Convex", role: "Backend" },
  { icon: "🔐", name: "Clerk", role: "Auth" },
  { icon: "💳", name: "Stripe", role: "Payments" },
  { icon: "📧", name: "Resend", role: "Email" },
  { icon: "📊", name: "PostHog", role: "Analytics" },
];
