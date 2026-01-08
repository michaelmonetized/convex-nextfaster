# Convex NextFaster

A highly performant e-commerce template combining the speed optimizations from [NextFaster](https://github.com/ethanniser/NextFaster) with a modern, production-ready stack: **Convex**, **Clerk**, **Stripe**, **Sentry**, **PostHog**, and **Resend**.

## 🚀 Performance Features

This template maintains all the performance optimizations from NextFaster:

### Partial Prerendering (PPR)
- Static shells served from the edge
- Dynamic content streamed in
- Best of SSG and SSR combined

### Smart Link Prefetching
- `IntersectionObserver`-based prefetching
- Prefetches when links enter viewport
- Pre-loads destination page images
- `mouseDown` navigation (feels instant)

### React Compiler
- Automatic memoization
- Optimized re-renders
- No manual `useMemo`/`useCallback` needed

### Inline CSS
- Critical CSS inlined
- Faster initial paint
- Reduced layout shift

## 📦 Tech Stack

| Technology | Purpose |
|------------|---------|
| [Next.js 15](https://nextjs.org) | React framework with App Router |
| [Convex](https://convex.dev) | Real-time backend & database |
| [Clerk](https://clerk.com) | Authentication & user management |
| [Stripe](https://stripe.com) | Payments & subscriptions |
| [Sentry](https://sentry.io) | Error tracking & monitoring |
| [PostHog](https://posthog.com) | Product analytics |
| [Resend](https://resend.com) | Transactional emails |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [Bun](https://bun.sh) | Package manager & runtime |

## 🏃 Quick Start

### 1. Clone the template

```bash
bunx create-next-app -e https://github.com/mchurley/convex-nextfaster my-store
cd my-store
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your API keys:
- **Convex**: Create a project at [convex.dev](https://convex.dev)
- **Clerk**: Create an app at [clerk.com](https://clerk.com)
- **Stripe**: Get keys from [stripe.com/dashboard](https://dashboard.stripe.com)
- **PostHog**: Create a project at [posthog.com](https://posthog.com)
- **Sentry**: Create a project at [sentry.io](https://sentry.io)
- **Resend**: Get API key from [resend.com](https://resend.com)

### 3. Install dependencies & start

```bash
bun install
bun run convex:dev  # Start Convex backend
bun run dev         # Start Next.js frontend
```

## 📁 Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Homepage
│   ├── products/           # Product pages
│   ├── cart/               # Shopping cart
│   ├── checkout/           # Checkout flow
│   └── api/                # API routes
├── components/
│   └── ui/
│       ├── link.tsx        # Optimized Link component
│       └── product-card.tsx # Product card with prefetching
├── convex/
│   ├── schema.ts           # Database schema
│   ├── products.ts         # Product queries/mutations
│   ├── cart.ts             # Cart management
│   ├── orders.ts           # Order processing
│   ├── users.ts            # User management
│   ├── emails.ts           # Email actions
│   └── http.ts             # Webhook endpoints
├── providers/
│   ├── convex-client-provider.tsx
│   └── posthog-provider.tsx
└── lib/
    └── utils.ts            # Utility functions
```

## 🔧 Configuration

### Convex Schema

The database schema includes:

- **products** - Product catalog with search indexing
- **categories** / **subcategories** - Product organization
- **carts** - Shopping cart with session management
- **orders** - Order tracking and history
- **users** - Extended user profiles
- **reviews** - Product reviews
- **wishlists** - User wishlists

### Webhooks

Configure these webhook endpoints:

| Service | Endpoint | Purpose |
|---------|----------|---------|
| Clerk | `/api/webhooks/clerk` | User sync |
| Stripe | `[convex-url]/stripe-webhook` | Payment events |

## 🎨 Customization

### Styling
This template uses Tailwind CSS. Customize colors and themes in `tailwind.config.ts`.

### Components
UI components are in `components/ui/`. The optimized `Link` component should be used for all internal navigation.

### Email Templates
Customize email templates in `convex/emails.ts`. Uses Resend for delivery.

## 📊 Analytics

PostHog is configured for:
- Page views
- User identification (linked to Clerk)
- Custom events

Add custom tracking:

```tsx
import posthog from 'posthog-js';

posthog.capture('product_viewed', { productId: '123' });
```

## 🔒 Authentication

Clerk handles:
- Email/password authentication
- Social logins (Google, GitHub, etc.)
- Multi-factor authentication
- Session management

Protected routes use Clerk's middleware.

## 💳 Payments

Stripe integration includes:
- Checkout Sessions
- Payment Intents
- Webhook handling for order confirmation
- Customer management

## 📧 Emails

Transactional emails via Resend:
- Order confirmations
- Shipping notifications
- Password resets (via Clerk)

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Convex

```bash
bun run convex:deploy
```

## 📈 Performance

Expected Lighthouse scores:
- **Performance**: 100
- **Accessibility**: 100
- **Best Practices**: 100
- **SEO**: 100

## 🙏 Credits

This template builds upon:
- [NextFaster](https://github.com/ethanniser/NextFaster) by [@ethanniser](https://twitter.com/ethanniser), [@RhysSullivan](https://twitter.com/RhysSullivan), and [@armans-code](https://twitter.com/ksw_arman)

## 📄 License

MIT - Use this template for any project!

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

---

Built with ❤️ by [Michael Hurley](https://michaelchurley.com) / [Hustle Launch](https://hustlelaunch.com)
