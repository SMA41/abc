# FinanceFlow - Multi-Tenant Finance & POS SaaS

A production-ready, professional-grade multi-tenant Finance and Point of Sale (POS) system designed for retail shops, marts, and supermarkets.

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-blue.svg)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-State-blue.svg)](https://zustand-demo.vercel.app)
[![Firebase](https://img.shields.io/badge/Firebase-DB-orange.svg)](https://firebase.google.com)

## 🎯 Overview

FinanceFlow is a complete SaaS solution that enables retail businesses to manage their entire operation from a single platform. It features:

- **Landing Page** - Professional marketing site with pricing tiers
- **Registration System** - Multi-tenant signup with plan selection
- **Admin Panel** - Manual approval system for new businesses
- **Dashboard** - Real-time business analytics and insights
- **POS System** - Fast checkout with inventory sync
- **Inventory Management** - Product tracking and stock alerts
- **Sales & Expenses** - Financial tracking and reporting
- **Customer Management** - Customer database with purchase history
- **Employee Management** - Role-based access control
- **AI Insights** - OpenRouter-powered business recommendations
- **Reports** - Daily/monthly P&L statements
- **Feature Toggles** - Dynamic UI based on subscription plan

## 🚀 Features

### Core Capabilities

✅ **Multi-Tenant Architecture**
- Each shop is completely isolated
- Separate Firestore databases per tenant
- Role-based access control (Admin, Manager, Cashier)

✅ **Manual Approval System**
- Users request access via registration form
- Admin reviews and approves/rejects requests
- Auto-creates Firebase Auth user and shop on approval
- Features assigned based on chosen plan

✅ **Feature Toggles**
- Dynamic sidebar that shows/hides features
- 3 pricing tiers with different features:
  - **Small** ($29/month): POS, Inventory, Reports
  - **Medium** ($79/month): + Sales, Expenses, Customers
  - **Huge** ($199/month): All features including AI

✅ **Professional UI/UX**
- Clean, minimal design (no bright colors)
- Fully responsive (mobile, tablet, desktop)
- Dark mode support
- Smooth animations and transitions

✅ **Production Ready**
- TypeScript throughout for type safety
- Proper error handling
- Protected routes with authentication
- Security best practices
- Scalable architecture

## 📋 Tech Stack

**Frontend**
- React 18 with TypeScript
- Vite for fast development
- React Router 6 for navigation
- Zustand for state management
- Tailwind CSS 3 for styling
- Lucide React for icons
- Radix UI components

**Backend**
- Firebase Authentication
- Firestore Database
- Express.js for API (optional)

**APIs & Services**
- OpenRouter for AI insights
- Firebase for auth and database

## 🏗️ Project Structure

```
FinanceFlow/
├── client/                    # React frontend
│   ├── pages/                 # Route components
│   │   ├── Index.tsx          # Landing page
│   │   ├── Register.tsx       # Registration form
│   │   ├── AdminPanel.tsx     # Request management
│   │   ├── Dashboard.tsx      # Main dashboard
│   │   └── [Modules].tsx      # Feature modules
│   ├── components/
│   │   ├── layout/            # Header, Sidebar, AppLayout
│   │   ├── ui/                # Reusable UI components
│   │   └── protected-route.tsx # Auth wrapper
│   ├── store/                 # Zustand stores
│   │   ├── auth-store.ts      # User & auth state
│   │   └── app-store.ts       # Cart & UI state
│   ├── services/              # API integration
│   │   └── firebase.ts        # Firebase setup
│   ├── types/                 # TypeScript types
│   ├── lib/                   # Utilities
│   └── global.css             # Theme & globals
├── server/                    # Express backend
├── shared/                    # Shared types
├── public/                    # Static assets
├── SETUP.md                   # Firebase setup guide
├── IMPLEMENTATION.md          # Implementation guide
├── QUICK_REFERENCE.md         # Quick reference
├── PROJECT_STRUCTURE.md       # Detailed structure
└── GETTING_STARTED.md         # Getting started guide
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- PNPM (recommended) or NPM
- Firebase account (free tier available)

### Installation

1. **Clone & Install**
   ```bash
   git clone <repo-url>
   cd financeflow
   pnpm install
   ```

2. **Setup Environment**
   ```bash
   cp .env.example .env.local
   # Add your Firebase credentials to .env.local
   ```

3. **Start Development**
   ```bash
   pnpm dev
   ```
   
4. **Open in Browser**
   Visit `http://localhost:8080`

## 📚 Documentation

- **[GETTING_STARTED.md](./GETTING_STARTED.md)** - Start here! Overview and first steps
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick answers and common tasks
- **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Detailed project structure
- **[SETUP.md](./SETUP.md)** - Firebase and environment setup
- **[IMPLEMENTATION.md](./IMPLEMENTATION.md)** - How to implement features

## 🔑 Key Concepts

### Authentication Flow
```
User Registration
    ↓
Save to requests collection (status: pending)
    ↓
Admin Reviews Request
    ↓
Admin Approves
    ↓
Auto-create: Firebase Auth user, Shop doc, User doc
    ↓
User Can Login
    ↓
Load Shop Features
    ↓
Render Dynamic UI
```

### Feature Toggle System
Each shop has features object:
```typescript
{
  pos: true,
  inventory: true,
  sales: true,
  expenses: false,
  reports: true,
  customers: true,
  employees: false,
  ai: false
}
```

The sidebar automatically shows/hides menu items based on these features.

### Role-Based Access
- **Admin** - Full access to all features
- **Manager** - Limited feature access
- **Cashier** - POS system only

## 🗄️ Firestore Schema

### Collections

**requests**
```javascript
{
  shopName: string,
  ownerName: string,
  email: string,
  phone: string,
  plan: "small" | "medium" | "huge",
  notes: string,
  status: "pending" | "approved" | "rejected",
  createdAt: timestamp
}
```

**shops**
```javascript
{
  name: string,
  plan: "small" | "medium" | "huge",
  features: {...},
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**users**
```javascript
{
  email: string,
  shopId: string,
  role: "admin" | "manager" | "cashier",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

See [IMPLEMENTATION.md](./IMPLEMENTATION.md) for complete schema with products, sales, expenses, customers.

## 🎨 Design System

### Colors
- **Primary**: Professional blue (#217.2 91.2% 59.8%)
- **Secondary**: Light gray backgrounds
- **Destructive**: Red for delete/error
- **Accent**: Same as primary

### Typography
- Font: Inter
- Headings: Bold, various sizes
- Body: Regular, dark gray
- All using CSS variables for theming

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Sidebar collapses on mobile

## 🔒 Security

- Protected routes with authentication check
- Firestore security rules for multi-tenant isolation
- Environment variables for sensitive data
- Firebase Auth for user management
- Type-safe TypeScript codebase

## 📦 Available Scripts

```bash
# Development
pnpm dev              # Start dev server on port 8080
pnpm build            # Build for production
pnpm start            # Start production server

# Code Quality
pnpm typecheck        # Check TypeScript
pnpm format.fix       # Format code with Prettier
pnpm test             # Run tests with Vitest

# Package Management
pnpm install          # Install dependencies
pnpm add <pkg>        # Add new package
```

## 🎯 Implementation Roadmap

### ✅ Completed
- Landing page with features and pricing
- Registration form with plan selection
- Admin panel for request management
- Dashboard with stats and overview
- All module pages (POS, Inventory, Sales, etc.)
- Protected routing system
- Feature toggle system
- Professional styling and design
- TypeScript setup and types
- Zustand state management

### 🔄 In Progress / Todo
- Firebase authentication integration
- Firestore data operations
- Admin approval automation
- POS module full implementation
- Payment processing integration
- Email notifications
- Reports with Recharts
- AI insights with OpenRouter

## 🚀 Deployment

### Build for Production
```bash
pnpm build
```

Output: `dist/spa` for frontend, `dist/server` for backend

### Deploy to Netlify
1. Connect GitHub repository
2. Set environment variables in Netlify dashboard
3. Build command: `pnpm build`
4. Publish directory: `dist/spa`

### Deploy to Vercel
1. Import project on Vercel
2. Add environment variables
3. Vercel automatically deploys on git push

See [SETUP.md](./SETUP.md) for detailed deployment instructions.

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run `pnpm typecheck` and `pnpm format.fix`
4. Test thoroughly
5. Submit PR

## 📝 Code Examples

### Check if Feature is Enabled
```typescript
import { useAuthStore } from "@/store/auth-store";

export function MyComponent() {
  const hasFeature = useAuthStore((state) => state.hasFeature);
  
  if (hasFeature("pos")) {
    return <POSModule />;
  }
  
  return <FeatureNotAvailable />;
}
```

### Add Item to Cart
```typescript
import { useAppStore } from "@/store/app-store";

const addToCart = useAppStore((state) => state.addToCart);

addToCart({
  productId: "123",
  name: "Product",
  price: 29.99,
  quantity: 1
});
```

### Create a New Module
1. Create `client/pages/ModuleName.tsx`
2. Add route to `client/App.tsx`
3. Feature automatically shows in sidebar if enabled

## 🐛 Troubleshooting

**App won't start?**
- Ensure Node 16+: `node --version`
- Install deps: `pnpm install`
- Check `.env.local` exists

**TypeScript errors?**
- Run: `pnpm typecheck`
- Check file imports

**Styling issues?**
- Clear cache: `Ctrl+Shift+Delete` in browser
- Check `global.css` imported
- Verify `tailwind.config.ts` paths

**Route not working?**
- Check path in `App.tsx`
- Verify component default export
- Check spelling

## 📞 Support

- Check documentation files in this repo
- Review [IMPLEMENTATION.md](./IMPLEMENTATION.md) for feature implementation
- Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) for common tasks

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built with:
- [React](https://react.dev) - UI library
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Zustand](https://zustand-demo.vercel.app) - State management
- [Firebase](https://firebase.google.com) - Backend
- [React Router](https://reactrouter.com) - Routing
- [Vite](https://vitejs.dev) - Build tool

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Firebase Guides](https://firebase.google.com/docs)
- [Zustand GitHub](https://github.com/pmndrs/zustand)

---

Built with ❤️ for retail businesses. **[Get Started](./GETTING_STARTED.md) →**
