# FinanceFlow Project Structure

Complete directory and file structure of the SaaS application.

## Root Level

```
.
├── client/                    # Frontend React application
├── server/                    # Express backend server
├── shared/                    # Shared types and utilities
├── public/                    # Static assets
├── .env.example               # Environment variables template
├── package.json               # Project dependencies
├── pnpm-lock.yaml            # Dependency lock file
├── tsconfig.json             # TypeScript configuration
├── tailwind.config.ts        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
├── vite.config.ts            # Vite configuration
├── vite.config.server.ts     # Vite server configuration
├── components.json           # UI components config
├── index.html                # HTML entry point
├── SETUP.md                  # Firebase setup guide
├── IMPLEMENTATION.md         # Implementation guide
├── QUICK_REFERENCE.md        # Quick reference guide
└── PROJECT_STRUCTURE.md      # This file
```

## Client Directory (`client/`)

### Pages (`client/pages/`)
```
pages/
├── Index.tsx                 # Landing page with pricing
├── Register.tsx              # Registration form
├── NotFound.tsx              # 404 page
├── AdminPanel.tsx            # Admin request management
├── Dashboard.tsx             # Main dashboard
├── POS.tsx                   # Point of sale module
├── Inventory.tsx             # Inventory management
├── Sales.tsx                 # Sales tracking
├── Expenses.tsx              # Expense tracking
├── Reports.tsx               # Business reports
├── Customers.tsx             # Customer management
├── Employees.tsx             # Employee management
├── AIInsights.tsx            # AI-powered insights
└── ModulePlaceholder.tsx     # Reusable module template
```

### Components (`client/components/`)
```
components/
├── layout/
│   ├── Header.tsx            # Top navigation bar
│   ├── Sidebar.tsx           # Dynamic side navigation
│   └── AppLayout.tsx         # Main app layout wrapper
├── ui/                       # Pre-built shadcn components
│   ├── accordion.tsx
│   ├── alert-dialog.tsx
│   ├── button.tsx
│   └── ... (40+ components)
└── protected-route.tsx       # Route protection wrapper
```

### Store (`client/store/`)
```
store/
├── auth-store.ts             # User & auth state (Zustand)
└── app-store.ts              # Cart & UI state (Zustand)
```

### Services (`client/services/`)
```
services/
└── firebase.ts               # Firebase integration (placeholder)
```

### Types (`client/types/`)
```
types/
└── index.ts                  # All TypeScript interfaces
```

### Lib (`client/lib/`)
```
lib/
├── utils.ts                  # Utility functions (cn)
└── utils.spec.ts             # Utils tests
```

### Root Files
```
client/
├── App.tsx                   # Main app component & routing
├── global.css                # Global styles & theme
└── vite-env.d.ts             # Vite environment types
```

## Server Directory (`server/`)

```
server/
├── index.ts                  # Express server setup
├── node-build.ts             # Build output handler
└── routes/
    ├── api.ts                # API route definitions
    └── demo.ts               # Example API endpoint
```

## Shared Directory (`shared/`)

```
shared/
└── api.ts                    # Shared API types
```

## Configuration Files

### TypeScript (`tsconfig.json`)
- Path aliases: `@` → `./client`, `@shared` → `./shared`
- Target: ES2020
- Module: ESNext

### Tailwind CSS (`tailwind.config.ts`)
- Dark mode: class-based
- Custom theme with CSS variables
- Animation utilities
- Responsive grid system

### Vite (`vite.config.ts`)
- Development port: 8080
- React plugin enabled
- Express integration
- Alias configuration

## Data Flow

### Authentication Flow
```
User → Register Form → Firestore (requests)
                ↓
            Admin Review
                ↓
    Approve → Create Auth User
            ↓ Create Shop
            ↓ Create User Doc
            ↓ Assign Features
                ↓
            User Login
```

### Feature Toggle Flow
```
User Logged In
    ↓
Load Auth Store (user, shop, features)
    ↓
Sidebar Component
    ↓
hasFeature("pos") → Show/Hide Menu Items
```

### State Management
```
Auth Store (Zustand)
  ├── user
  ├── shop
  ├── features
  ├── isAuthenticated
  └── isLoading

App Store (Zustand)
  ├── cart
  ├── sidebarOpen
  └── UI helpers
```

## File Dependencies

### App.tsx Dependencies
```
App.tsx
├── global.css
├── UI Toaster
├── React Query
├── React Router
├── Pages
│   ├── Index (Landing)
│   ├── Register
│   ├── AdminPanel
│   ├── Dashboard
│   └── Modules
├── Components
│   ├── ProtectedRoute
│   └── AppLayout
│       ├── Header
│       ├── Sidebar
│       └── Main Content
└── Auth Store
```

### Sidebar Dependencies
```
Sidebar.tsx
├── Auth Store (features, user)
├── App Store (sidebar state)
├── Router (useLocation, Link)
└── Lucide Icons
```

## Environment Variables

```env
VITE_FIREBASE_API_KEY          # Firebase API Key
VITE_FIREBASE_AUTH_DOMAIN      # Firebase Auth Domain
VITE_FIREBASE_PROJECT_ID       # Firebase Project ID
VITE_FIREBASE_STORAGE_BUCKET   # Firebase Storage Bucket
VITE_FIREBASE_MESSAGING_SENDER_ID  # Firebase Sender ID
VITE_FIREBASE_APP_ID           # Firebase App ID
VITE_OPENROUTER_API_KEY        # OpenRouter API Key
```

## Build Output

```
dist/
├── spa/                       # Frontend build
│   ├── index.html
│   ├── assets/
│   │   ├── *.js
│   │   └── *.css
│   └── ...
└── server/                    # Backend build
    └── node-build.mjs
```

## Styling Architecture

### CSS Variables (global.css)
- Color system with HSL values
- Theme variables for light/dark modes
- Border radius, spacing, typography

### Tailwind Utilities
- Responsive design system
- Component utilities (`btn-primary`, etc.)
- Animation system
- Dark mode support

## Module Organization

Each feature module follows pattern:
```
Feature Module
├── Page Component (client/pages/ModuleName.tsx)
├── Zustand Store (if complex state)
├── Services (API calls, Firebase queries)
├── Components (Sub-components)
└── Types (Module-specific types)
```

## Routing Structure

### Public Routes
- `/` - Landing page
- `/register` - Registration
- `/admin` - Admin panel
- `*` - 404 Not Found

### Protected Routes
- `/app/dashboard` - Dashboard
- `/app/pos` - POS System
- `/app/inventory` - Inventory
- `/app/sales` - Sales
- `/app/expenses` - Expenses
- `/app/reports` - Reports
- `/app/customers` - Customers
- `/app/employees` - Employees
- `/app/ai` - AI Insights
- `/app/*` - 404 in app

## Component Hierarchy

```
<App>
  <BrowserRouter>
    <Routes>
      <Route path="/" <Index />
      <Route path="/register" <Register />
      <Route path="/admin" <AdminPanel />
      <Route path="/app/*">
        <ProtectedRoute>
          <AppLayout>
            <Header />
            <Sidebar />
            <main>
              <Route path="/dashboard" <Dashboard />
              ...
            </main>
          </AppLayout>
        </ProtectedRoute>
      </Route>
      <Route path="*" <NotFound />
    </Routes>
  </BrowserRouter>
</App>
```

## Key Design Patterns

### Protected Routes
```typescript
<ProtectedRoute>
  <AppLayout>
    <ProtectedComponent />
  </AppLayout>
</ProtectedRoute>
```

### Feature Conditional Rendering
```typescript
if (hasFeature("pos")) {
  // Render POS-specific UI
}
```

### State Management
```typescript
const state = useAuthStore((s) => s.user);
const setState = useAuthStore((s) => s.setUser);
```

### Styling with cn()
```typescript
className={cn(
  "base-classes",
  { "conditional-class": condition },
  props.className
)}
```

## Testing Structure

- Test files: `*.spec.ts` or `*.test.ts`
- Alongside component files
- Use Vitest as test runner
- Command: `pnpm test`

## Development Workflow

1. **Start Dev Server**: `pnpm dev`
2. **Make Changes**: Edit files in `client/`
3. **View Live Preview**: Browser updates on save
4. **Check Types**: `pnpm typecheck`
5. **Format Code**: `pnpm format.fix`
6. **Build**: `pnpm build`
7. **Deploy**: Push to Git, trigger CI/CD

## Performance Considerations

- Code splitting at route level
- Lazy loading for heavy modules
- Zustand for lightweight state
- React Query for data fetching
- Tailwind for optimized CSS
- Image optimization in public/

## Security Layers

1. **Routing**: ProtectedRoute wrapper
2. **Auth Store**: Tracks authenticated state
3. **Firebase Rules**: Firestore access control
4. **Environment Variables**: Secret handling
5. **Type Safety**: TypeScript validation

## Scalability Notes

- Modular structure for feature additions
- Zustand easily extensible
- Firestore scales automatically
- Tailwind for CSS maintenance
- Component library for reusability
- Clear separation of concerns

This structure allows for:
- Easy feature addition
- Clear code organization
- Team collaboration
- Production readiness
- Maintenance and scaling
