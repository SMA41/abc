# FinanceFlow Implementation Guide

This document provides detailed instructions on implementing the core features of the FinanceFlow SaaS application.

## Architecture Overview

FinanceFlow is built with:
- **Frontend**: React 18 with Vite and TypeScript
- **State Management**: Zustand for auth and app state
- **Backend**: Firebase (Firestore + Authentication)
- **Styling**: Tailwind CSS with custom design tokens
- **API**: OpenRouter for AI insights

## Core Modules

### 1. Public Website
- **Landing Page** (`client/pages/Index.tsx`)
  - Features overview
  - Pricing tiers
  - Call-to-action buttons
  
- **Registration Form** (`client/pages/Register.tsx`)
  - Shop and owner information
  - Contact details
  - Plan selection
  - Saves to `requests` collection in Firestore

### 2. Admin Panel
- **Location**: `client/pages/AdminPanel.tsx`
- **Features**:
  - View all requests (pending, approved, rejected)
  - Filter by status
  - Expand to see full details
  - Approve/reject with one click
  - Stats dashboard

**Admin Approval Workflow**:
```
User submits request
↓
Saved to requests collection (status: pending)
↓
Admin reviews on Admin Panel
↓
Admin clicks Approve
↓
System creates:
  - Firebase Auth user
  - Shop document
  - User document
  - Assigns features based on plan
↓
Update request status to "approved"
↓
User can now login
```

### 3. Authentication System
- **Store**: `client/store/auth-store.ts`
- **State**: User, Shop, Features, Loading, Authenticated
- **Protected Route**: `client/components/protected-route.tsx`

**Implementation Steps**:
1. Initialize Firebase Auth in `services/firebase.ts`
2. On app mount, check if user is logged in
3. Load user data from Firestore
4. Load shop data and features
5. Update auth store

### 4. Feature Toggle System
- **Type**: `Features` in `client/types/index.ts`
- **Structure**:
  ```typescript
  {
    pos: boolean,
    inventory: boolean,
    sales: boolean,
    expenses: boolean,
    reports: boolean,
    customers: boolean,
    employees: boolean,
    ai: boolean
  }
  ```

- **Usage in Sidebar** (`client/components/layout/Sidebar.tsx`):
  ```typescript
  if (hasFeature("pos")) {
    // Add POS to navigation
  }
  ```

- **Plan-based Assignment**:
  - **Small** ($29): POS, Inventory, Reports
  - **Medium** ($79): Small + Sales, Expenses, Customers
  - **Huge** ($199): All features

### 5. Module Structure

Each module has:
- Page component in `client/pages/`
- Placeholder UI with coming soon message
- Features list

**Modules**:
1. **POS** (`client/pages/POS.tsx`)
   - Shopping cart
   - Product search
   - Payment processing
   - Receipt printing

2. **Inventory** (`client/pages/Inventory.tsx`)
   - Product CRUD
   - Stock tracking
   - Low stock alerts

3. **Sales** (`client/pages/Sales.tsx`)
   - Sales tracking
   - Revenue analysis
   - Top products

4. **Expenses** (`client/pages/Expenses.tsx`)
   - Expense recording
   - Categorization
   - Expense reports

5. **Reports** (`client/pages/Reports.tsx`)
   - Daily/Monthly reports
   - Profit & loss
   - Analytics

6. **Customers** (`client/pages/Customers.tsx`)
   - Customer database
   - Purchase history
   - Loyalty programs

7. **Employees** (`client/pages/Employees.tsx`)
   - Staff management
   - Role assignment
   - Attendance

8. **AI Insights** (`client/pages/AIInsights.tsx`)
   - Business recommendations
   - Demand forecasting
   - Revenue optimization

## Implementation Roadmap

### Phase 1: Core Infrastructure (Current)
- [x] Landing page
- [x] Registration form
- [x] Admin panel UI
- [x] Routing structure
- [x] State management setup
- [x] Protected routes
- [ ] Firebase integration

### Phase 2: Authentication
- [ ] Implement Firebase Auth
- [ ] User login/logout
- [ ] Password reset
- [ ] Session management

### Phase 3: Admin Features
- [ ] Firebase Firestore integration
- [ ] Auto-create users on approval
- [ ] Email notifications
- [ ] Admin dashboard

### Phase 4: Core Modules
- [ ] POS module (full implementation)
- [ ] Inventory management
- [ ] Sales tracking
- [ ] Basic reports

### Phase 5: Advanced Features
- [ ] Expense tracking
- [ ] Customer management
- [ ] Employee management
- [ ] Advanced analytics

### Phase 6: AI & Polish
- [ ] OpenRouter integration
- [ ] AI insights generation
- [ ] Performance optimization
- [ ] Mobile optimization

## Firebase Integration Checklist

- [ ] Install Firebase SDK
  ```bash
  npm install firebase
  ```

- [ ] Update `client/services/firebase.ts` with:
  - Firebase initialization
  - Auth methods (signUp, signIn, signOut, resetPassword)
  - Firestore methods (create, read, update, delete)

- [ ] Create Firestore collections:
  - `requests` - User access requests
  - `shops` - Shop information
  - `users` - User profiles
  - `products` - Inventory
  - `sales` - Transaction records
  - `expenses` - Expense records
  - `customers` - Customer data

- [ ] Set up authentication:
  - Email/Password sign-in
  - Custom claims for admin verification
  - Session management

- [ ] Update auth-store to use Firebase

## Firestore Security Rules

Production rules template:
```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own data
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow write: if request.auth.uid == userId && request.auth.token.role == 'admin';
    }

    // Shop data
    match /shops/{shopId} {
      allow read: if request.auth.uid != null && 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.shopId == shopId;
      allow write: if request.auth.uid != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' &&
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.shopId == shopId;
    }

    // Admin only - requests
    match /requests/{requestId} {
      allow create: if true; // Public registration
      allow read, write: if request.auth.uid != null && 
                            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Products, sales, etc.
    match /{document=**} {
      allow read, write: if request.auth.uid != null;
    }
  }
}
```

## Key Patterns

### Using Auth Store
```typescript
import { useAuthStore } from "@/store/auth-store";

export function MyComponent() {
  const user = useAuthStore((state) => state.user);
  const shop = useAuthStore((state) => state.shop);
  const hasFeature = useAuthStore((state) => state.hasFeature);

  if (hasFeature("pos")) {
    // Show POS features
  }
}
```

### Using App Store
```typescript
import { useAppStore } from "@/store/app-store";

export function Cart() {
  const cart = useAppStore((state) => state.cart);
  const addToCart = useAppStore((state) => state.addToCart);
  const clearCart = useAppStore((state) => state.clearCart);
}
```

### Creating New Pages
1. Create component in `client/pages/ModuleName.tsx`
2. Export default component
3. Add route to `client/App.tsx`
4. Add to sidebar in `client/components/layout/Sidebar.tsx` (if needed)

### Creating New Components
1. Create in `client/components/`
2. Use TypeScript for type safety
3. Use cn() utility for class merging
4. Follow naming conventions

## Styling Guidelines

- Use Tailwind utilities primarily
- Use CSS variables for colors: `bg-primary`, `text-foreground`
- Custom components: Use `@layer components` in `global.css`
- Responsive: Mobile-first approach
- Dark mode: Built in with Tailwind's dark class

## Testing

Run tests:
```bash
pnpm test
```

Test files: Create `.spec.ts` or `.test.ts` files alongside components

## Deployment

### Build for Production
```bash
pnpm build
```

### Deploy to Netlify
```bash
# Environment variables needed:
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_OPENROUTER_API_KEY
```

Build command: `pnpm build`
Publish directory: `dist/spa`

## Performance Tips

1. Code splitting for modules
2. Lazy load large components
3. Memoize expensive computations
4. Use virtual scrolling for long lists
5. Optimize images
6. Minify and compress assets

## Common Issues & Solutions

**Issue**: Components not rendering
- Check route configuration
- Verify imports
- Check protected route logic

**Issue**: Auth state not persisting
- Verify Firebase session management
- Check local storage
- Verify Zustand persistence (if added)

**Issue**: Styling not applying
- Check Tailwind CSS import
- Verify class names (no spaces)
- Check CSS variables in global.css

## Next Steps

1. Set up Firebase project
2. Implement Firebase integration
3. Build out the POS module
4. Add payment processing
5. Implement reports with Recharts
6. Add email notifications
7. Deploy to production

## Resources

- [Firebase Docs](https://firebase.google.com/docs)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [OpenRouter API](https://openrouter.ai)
