# FinanceFlow Quick Reference

## Project URL Structure

### Public Pages
- `/` - Landing page with pricing and features
- `/register` - Registration form for new businesses
- `/admin` - Admin panel for request management

### Protected App Routes (requires login)
- `/app/dashboard` - Main dashboard with stats
- `/app/pos` - Point of sale system
- `/app/inventory` - Inventory management
- `/app/sales` - Sales tracking
- `/app/expenses` - Expense management
- `/app/reports` - Business reports
- `/app/customers` - Customer management
- `/app/employees` - Employee management
- `/app/ai` - AI insights

## Key Files & Their Purpose

### Authentication & State
- `client/store/auth-store.ts` - User, shop, and features state
- `client/store/app-store.ts` - Cart and UI state
- `client/components/protected-route.tsx` - Route protection
- `client/services/firebase.ts` - Firebase integration (TODO)

### Pages
- `client/pages/Index.tsx` - Landing page
- `client/pages/Register.tsx` - Registration
- `client/pages/AdminPanel.tsx` - Request approval
- `client/pages/Dashboard.tsx` - Main dashboard
- `client/pages/[ModuleName].tsx` - Feature modules

### Components
- `client/components/layout/Header.tsx` - Top navigation
- `client/components/layout/Sidebar.tsx` - Side navigation with feature toggles
- `client/components/layout/AppLayout.tsx` - Main app layout wrapper

### Styling
- `client/global.css` - CSS variables and global styles
- `tailwind.config.ts` - Tailwind configuration
- Uses CSS variables: `hsl(var(--primary))`, etc.

### Types
- `client/types/index.ts` - All TypeScript interfaces

## Common Tasks

### Add a New Feature Module
1. Create `client/pages/ModuleName.tsx`
   ```typescript
   import { ModulePlaceholder } from "./ModulePlaceholder";
   import { IconName } from "lucide-react";

   export function ModuleName() {
     return (
       <ModulePlaceholder
         title="Module Title"
         description="Description"
         icon={<IconName />}
         features={["Feature 1", "Feature 2"]}
       />
     );
   }
   ```

2. Add route to `client/App.tsx`
   ```typescript
   import ModuleName from "./pages/ModuleName";
   // In routes...
   <Route path="/modulename" element={<ModuleName />} />
   ```

3. Add to features in `client/types/index.ts` Features interface

4. Sidebar will auto-show if feature is enabled

### Check if Feature is Enabled
```typescript
import { useAuthStore } from "@/store/auth-store";

export function MyComponent() {
  const hasFeature = useAuthStore((state) => state.hasFeature);
  
  if (hasFeature("pos")) {
    // Show POS features
  }
}
```

### Add to Cart
```typescript
import { useAppStore } from "@/store/app-store";

const addToCart = useAppStore((state) => state.addToCart);

addToCart({
  productId: "123",
  name: "Product Name",
  price: 29.99,
  quantity: 1
});
```

### Update Colors/Styling
Edit `client/global.css`:
- Update CSS variables in `:root` for light mode
- Update in `.dark` for dark mode
- Format: `--name: hsl value` (e.g., `--primary: 217.2 91.2% 59.8%`)

## Plan Features Matrix

| Feature | Small | Medium | Huge |
|---------|-------|--------|------|
| POS | ✓ | ✓ | ✓ |
| Inventory | ✓ | ✓ | ✓ |
| Sales | ✗ | ✓ | ✓ |
| Expenses | ✗ | ✓ | ✓ |
| Reports | ✓ | ✓ | ✓ |
| Customers | ✗ | ✓ | ✓ |
| Employees | ✗ | ✗ | ✓ |
| AI Insights | ✗ | ✗ | ✓ |

## Database Collections (Firestore)

```
requests/
  {id}
    shopName: string
    ownerName: string
    email: string
    phone: string
    plan: "small" | "medium" | "huge"
    status: "pending" | "approved" | "rejected"
    notes: string
    createdAt: timestamp

shops/
  {shopId}
    name: string
    plan: "small" | "medium" | "huge"
    features: {pos, inventory, sales, ...}
    createdAt: timestamp
    updatedAt: timestamp

users/
  {userId}
    email: string
    shopId: string
    role: "admin" | "manager" | "cashier"
    createdAt: timestamp
    updatedAt: timestamp
```

## Environment Variables

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_OPENROUTER_API_KEY=...
```

## Command Reference

```bash
# Development
pnpm dev                  # Start dev server

# Production
pnpm build               # Build for production
pnpm start               # Start production server

# Code Quality
pnpm typecheck           # Check TypeScript
pnpm format.fix          # Format code
pnpm test                # Run tests

# Package Manager
pnpm install             # Install dependencies
pnpm add package-name    # Add package
```

## Color System

### Primary Colors
- Primary: Used for main actions and CTAs
- Secondary: Used for backgrounds and subtle elements
- Accent: Same as primary for consistency

### Semantic Colors
- Destructive: Red for delete/error actions
- Success: Green for successful actions
- Warning: Yellow for pending/caution
- Info: Blue for informational messages

### Theme Tokens
All colors use CSS variables:
- `bg-primary`, `text-primary`, `border-primary`
- `bg-secondary`, `text-secondary`
- `bg-card`, `text-card-foreground`
- etc.

## Responsive Breakpoints (Tailwind)

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

Mobile-first: Start with mobile styles, then add `md:` for larger screens.

## Icons (lucide-react)

Common icons used:
- `ShoppingCart` - POS
- `Package` - Inventory
- `TrendingUp` - Sales/Growth
- `DollarSign` - Finance
- `Users` - Customers
- `FileText` - Reports
- `Sparkles` - AI
- `Menu` - Navigation
- `Settings` - Settings
- `LogOut` - Logout

See all: https://lucide.dev

## Useful Links

- [Firebase Console](https://console.firebase.google.com)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)
- [React Router](https://reactrouter.com)
- [Zustand](https://github.com/pmndrs/zustand)
- [OpenRouter](https://openrouter.ai)

## Troubleshooting

**App won't start?**
- Check Node.js version (16+)
- Run `pnpm install`
- Check `.env.local` exists

**Styling looks wrong?**
- Check Tailwind CSS import in App.tsx
- Verify CSS variables in global.css
- Clear browser cache

**Routes not working?**
- Check route path format (should start with `/`)
- Verify component export
- Check App.tsx routes configuration

**Can't login?**
- Verify Firebase project is set up
- Check environment variables
- Check Firestore security rules

## Getting Help

1. Check IMPLEMENTATION.md for detailed guides
2. Check SETUP.md for Firebase setup
3. Review existing component code for patterns
4. Check TypeScript types in `client/types/index.ts`
5. Run `pnpm typecheck` to find issues
