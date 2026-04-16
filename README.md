# Nexis - Personal Finance Management Platform

A modern, full-stack financial management application built with Next.js, Prisma, and PostgreSQL. Nexis helps users track transactions, manage multiple accounts, set budgets, and scan receipts with AI-powered vision capabilities.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL database
- Clerk account (authentication)
- Google Vision API (for receipt scanning)

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
Create a `.env.local` file in the root directory with:
```env
DATABASE_URL=your_postgresql_url
DIRECT_URL=your_direct_postgresql_url
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
GOOGLE_VISION_API_KEY=your_google_vision_key
INNGEST_EVENT_KEY=your_inngest_key
INNGEST_SIGNING_KEY=your_inngest_signing_key
RESEND_API_KEY=your_resend_api_key
```

3. **Initialize the database:**
```bash
npx prisma migrate dev
npx prisma db seed
```

4. **Start the development server:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint checks
- `npm run email:dev` - Start React Email development server

## 🏗️ Project Architecture

### Directory Structure

```
nexis/
├── app/                          # Next.js App Router - Main application
│   ├── globals.css              # Global styles
│   ├── layout.js                # Root layout wrapper
│   ├── page.jsx                 # Landing page
│   ├── not-found.jsx            # 404 page
│   │
│   ├── (main)/                  # Main protected routes group
│   │   ├── layout.js            # Protected routes layout
│   │   │
│   │   ├── dashboard/           # Dashboard module
│   │   │   ├── layout.js        # Dashboard layout
│   │   │   ├── page.js          # Dashboard main page
│   │   │   └── _components/
│   │   │       ├── account-card.jsx           # Account display card
│   │   │       ├── budget-progress.jsx        # Budget progress indicator
│   │   │       └── transaction-overview.jsx   # Transaction summary chart
│   │   │
│   │   ├── account/             # Accounts management module
│   │   │   ├── _components/
│   │   │   │   ├── account-chart.jsx          # Account balance chart
│   │   │   │   └── transaction-table.jsx      # Account transactions table
│   │   │   └── [id]/
│   │   │       └── page.jsx     # Individual account detail page
│   │   │
│   │   └── transaction/         # Transaction management module
│   │       ├── create/
│   │       │   └── page.jsx     # Create transaction page
│   │       └── _components/
│   │           ├── receipt-scanner.jsx        # Google Vision receipt scanner
│   │           └── transaction-form.jsx       # Transaction input form
│   │
│   ├── api/                     # API Routes
│   │   ├── inngest/
│   │   │   └── route.js         # Inngest webhook endpoint
│   │   └── seed/
│   │       └── route.js         # Database seeding endpoint
│   │
│   ├── sign-in/                 # Clerk authentication pages
│   │   └── [[...rest]]/
│   │       └── page.jsx         # Clerk sign-in page
│   │
│   ├── sign-up/                 # Clerk registration
│   │   └── page.jsx             # Clerk sign-up page
│   │
│   └── lib/
│       └── schema.js            # Database schema definitions
│
├── actions/                     # Server Actions - Backend logic
│   ├── accounts.js              # Account CRUD operations
│   ├── budget.js                # Budget management
│   ├── dashboard.js             # Dashboard data aggregation
│   ├── transaction.js           # Transaction operations
│   ├── send-email.js            # Email sending logic
│   └── seed.js                  # Database seeding functions
│
├── components/                  # Reusable React Components
│   ├── header.jsx               # Main navigation header
│   ├── hero.jsx                 # Landing page hero section
│   ├── create-account-drawer.jsx # Account creation modal
│   └── ui/                      # UI Component Library (Radix UI + Tailwind)
│       ├── badge.jsx            # Badge component
│       ├── button.jsx           # Button component
│       ├── calendar.jsx         # Date picker calendar
│       ├── card.jsx             # Card container
│       ├── checkbox.jsx         # Checkbox input
│       ├── drawer.jsx           # Drawer/sidebar component
│       ├── dropdown-menu.jsx    # Dropdown menu
│       ├── input.jsx            # Text input field
│       ├── popover.jsx          # Popover overlay
│       ├── progress.jsx         # Progress bar
│       ├── select.jsx           # Select dropdown
│       ├── switch.jsx           # Toggle switch
│       ├── table.jsx            # Data table
│       ├── tooltip.jsx          # Tooltip overlay
│       └── sonner.jsx           # Toast notifications
│
├── lib/                         # Utility Libraries & Helpers
│   ├── prisma.js                # Prisma ORM client instance
│   ├── arcjet.js                # Arcjet security/rate limiting
│   ├── checkUser.js             # User authentication verification
│   ├── utils.js                 # General utility functions
│   └── inngest/
│       ├── client.js            # Inngest workflow client
│       └── functions.js         # Workflow function definitions
│
├── data/                        # Static Data & Constants
│   ├── categories.js            # Transaction categories
│   └── landing.js               # Landing page content
│
├── emails/                      # Email Templates
│   └── template.jsx             # Email template components
│
├── hooks/                       # Custom React Hooks
│   └── use-fetch.jsx            # Data fetching hook
│
├── prisma/                      # Database & ORM
│   ├── schema.prisma            # Prisma database schema
│   └── migrations/              # Database migrations
│       ├── migration_lock.toml
│       └── 20260128195731_add_finance_schema/
│           └── migration.sql
│
├── public/                      # Static assets
│
├── configuration files:
│   ├── components.json          # Shadcn/ui component configuration
│   ├── jsconfig.json            # JavaScript compiler config
│   ├── next.config.mjs          # Next.js configuration
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   ├── postcss.config.mjs       # PostCSS configuration
│   ├── eslint.config.mjs        # ESLint rules
│   ├── middleware.js            # Next.js middleware
│   ├── package.json             # Dependencies & scripts
│   └── GOOGLE_VISION_SETUP.md   # Google Vision API setup guide
```

## 🛠️ Technology Stack

### Frontend
- **Framework:** Next.js 16.1.4
- **UI Library:** React 19.2.3
- **Component Library:** Radix UI + Shadcn/ui
- **Styling:** Tailwind CSS with PostCSS
- **Forms:** React Hook Form + Zod (validation)
- **Icons:** Lucide React
- **Charts:** Recharts (data visualization)
- **Notifications:** Sonner (toast notifications)
- **Theme Management:** Next Themes

### Backend & Database
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** Clerk
- **Server Actions:** Next.js Server Actions
- **Email:** React Email + Resend
- **Workflow Automation:** Inngest

### Security & DevOps
- **Rate Limiting & Security:** Arcjet
- **Linting:** ESLint
- **Vision AI:** Google Vision API (receipt scanning)
- **Middleware:** Custom Next.js middleware for auth

## 📊 Database Schema

The application uses Prisma ORM with PostgreSQL. Main entities:

- **User** - User account with Clerk integration
- **Account** - Financial accounts (checking, savings, etc.)
- **Transaction** - Financial transactions with recurring support
- **Budget** - Budget tracking with category support

### Key Features
- Multi-account support per user
- Transaction categorization
- Recurring transaction automation with Inngest
- Receipt scanning with Google Vision API
- Budget management and alerts
- Email notifications via Resend

## 🔐 Authentication

Uses Clerk for secure authentication:
- Sign-up/Sign-in pages at `/sign-up` and `/sign-in`
- Protected routes with middleware verification
- User profile sync with database

## 🚀 Deployment

This application is optimized for deployment on **Vercel**:

1. Push code to Git repository
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Vercel automatically builds and deploys on push

Alternative deployment platforms: Railway, Heroku, AWS, Google Cloud

## 📝 Environment Variables Reference

```
DATABASE_URL              PostgreSQL connection string
DIRECT_URL               Direct database URL for Prisma
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY    Clerk public key
CLERK_SECRET_KEY         Clerk secret key
GOOGLE_VISION_API_KEY    Google Cloud Vision API key
INNGEST_EVENT_KEY        Inngest signing key
INNGEST_SIGNING_KEY      Inngest event key
RESEND_API_KEY          Resend email service API key
ARCJET_KEY              Arcjet security key
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Inngest Documentation](https://www.inngest.com/docs)

## 📄 License

This project is private. All rights reserved.
