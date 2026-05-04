# Complete UI Update Scripts for All Pages

## INVENTORY.TSX Updates

### 1. Header Section (Line ~196-231)
**Replace:**
```tsx
<div className="space-y-6">
  {/* Header */}
  <div className="flex justify-between items-start">
    <div>
      <h1 className="text-3xl font-bold mb-2">Inventory Management</h1>
      <p className="text-muted-foreground">Track and manage your products and stock levels</p>
    </div>
```

**With:**
```tsx
{/* Header */}
<div className="mb-4">
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-xl font-semibold">Inventory</h1>
      <p className="text-xs text-muted-foreground mt-0.5">Track and manage your products</p>
    </div>
```

### 2. Buttons (Line ~208-230)
**Replace:**
```tsx
className="px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 flex items-center gap-2"
```

**With:**
```tsx
className="px-3 py-1.5 border border-border rounded-md text-xs font-medium flex items-center gap-1.5"
className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium flex items-center gap-1.5"
className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium flex items-center gap-1.5"
```

### 3. Icons in Buttons
**Replace:**
```tsx
<Download className="w-4 h-4" />
<Upload className="w-4 h-4" />
<Plus className="w-4 h-4" />
```

**With:**
```tsx
<Download className="w-3.5 h-3.5" />
<Upload className="w-3.5 h-3.5" />
<Plus className="w-3.5 h-3.5" />
```

### 4. Search Input (Find search input)
**Replace:**
```tsx
className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
```

**With:**
```tsx
className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
```

### 5. Stats Cards (Find stats section)
**Replace:**
```tsx
<div className="card-elevated p-6">
  <p className="text-sm text-muted-foreground mb-1">Label</p>
  <p className="text-3xl font-bold">Value</p>
```

**With:**
```tsx
<div className="card-elevated p-3">
  <div className="flex items-center justify-between mb-1">
    <p className="text-[10px] text-muted-foreground uppercase">LABEL</p>
    <Icon className="w-3 h-3 text-muted-foreground" />
  </div>
  <p className="text-lg font-semibold">Value</p>
```

### 6. Product Cards/Table
**Replace:**
```tsx
className="p-4 hover:bg-secondary/50"
className="p-6"
```

**With:**
```tsx
className="p-3"
className="p-3"
```

---

## SALES.TSX Updates

### 1. Header
**Replace:**
```tsx
<h1 className="text-3xl font-bold mb-2">Sales History</h1>
<p className="text-sm text-muted-foreground">View and manage all sales</p>
```

**With:**
```tsx
<h1 className="text-xl font-semibold">Sales</h1>
<p className="text-xs text-muted-foreground mt-0.5">View and manage all transactions</p>
```

### 2. Stats Cards
**Replace:**
```tsx
<div className="card-elevated p-6">
  <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
  <p className="text-3xl font-bold text-green-600">Rs{totalSales}</p>
  <div className="p-3 rounded-lg bg-green-100 text-green-600">
    <DollarSign className="w-6 h-6" />
  </div>
```

**With:**
```tsx
<div className="card-elevated p-3">
  <div className="flex items-center justify-between mb-1">
    <p className="text-[10px] text-muted-foreground uppercase">TOTAL REVENUE</p>
    <DollarSign className="w-3 h-3 text-muted-foreground" />
  </div>
  <p className="text-lg font-semibold text-green-600">Rs{totalSales}</p>
```

### 3. Filter Buttons
**Replace:**
```tsx
className="px-4 py-2 rounded-lg font-medium text-sm"
```

**With:**
```tsx
className="px-3 py-1.5 rounded-md text-xs font-medium"
```

---

## EXPENSES.TSX Updates

### 1. Header
**Replace:**
```tsx
<h1 className="text-3xl font-bold mb-2">Expense Management</h1>
```

**With:**
```tsx
<h1 className="text-xl font-semibold">Expenses</h1>
<p className="text-xs text-muted-foreground mt-0.5">Track business expenses</p>
```

### 2. Stats
**Replace:**
```tsx
<p className="text-3xl font-bold text-red-600">Rs{totalExpenses}</p>
```

**With:**
```tsx
<p className="text-lg font-semibold text-red-600">Rs{totalExpenses}</p>
```

---

## CUSTOMERS.TSX Updates

### 1. Header
**Replace:**
```tsx
<h1 className="text-3xl font-bold mb-2">Customer Management</h1>
```

**With:**
```tsx
<h1 className="text-xl font-semibold">Customers</h1>
<p className="text-xs text-muted-foreground mt-0.5">Manage your customer database</p>
```

### 2. Stats
**Replace:**
```tsx
<p className="text-3xl font-bold">{customers.length}</p>
```

**With:**
```tsx
<p className="text-lg font-semibold">{customers.length}</p>
```

---

## EMPLOYEES.TSX Updates

### 1. Header
**Replace:**
```tsx
<h1 className="text-3xl font-bold mb-2">Employee Management</h1>
```

**With:**
```tsx
<h1 className="text-xl font-semibold">Employees</h1>
<p className="text-xs text-muted-foreground mt-0.5">Manage your team</p>
```

---

## REPORTS.TSX Updates

### 1. Header
**Replace:**
```tsx
<h1 className="text-3xl font-bold mb-2">Reports</h1>
```

**With:**
```tsx
<h1 className="text-xl font-semibold">Reports</h1>
<p className="text-xs text-muted-foreground mt-0.5">Business analytics and insights</p>
```

### 2. Stats Cards
**Replace:**
```tsx
<p className="text-3xl font-bold">Rs{value}</p>
```

**With:**
```tsx
<p className="text-lg font-semibold">Rs{value}</p>
```

### 3. Chart Containers
**Replace:**
```tsx
className="card-elevated p-6"
```

**With:**
```tsx
className="card-elevated p-3"
```

---

## UNIVERSAL CHANGES (Apply to ALL pages)

### Remove These Classes Everywhere:
- `hover:bg-*` (all hover background classes)
- `hover:text-*` (all hover text classes)
- `hover:shadow-*` (all hover shadow classes)
- `hover:opacity-*` (all hover opacity classes)
- `transition-colors`
- `transition-opacity`
- `transition-shadow`
- `transition-all`
- `bg-green-100`, `bg-blue-100`, `bg-purple-100`, etc. (icon backgrounds)
- `rounded-lg` → use `rounded-md`
- `rounded-xl` → use `rounded-md`

### Replace These Patterns:
- `text-3xl font-bold` → `text-xl font-semibold` (headers)
- `text-2xl` → `text-lg` (section titles)
- `text-3xl` → `text-lg` (stats values)
- `p-6` → `p-3` (card padding)
- `p-4` → `p-3` (item padding)
- `px-4 py-2` → `px-3 py-1.5` (buttons)
- `py-2.5` → `py-1.5` (inputs)
- `mb-6` → `mb-4` (section margins)
- `gap-4` → `gap-3` (grid gaps)
- `w-6 h-6` → `w-3 h-3` (stat icons)
- `w-5 h-5` → `w-4 h-4` (header icons)
- `w-4 h-4` → `w-3.5 h-3.5` (button icons)

### Add These Classes:
- `text-[10px] uppercase` for labels
- `text-muted-foreground` for descriptions
- `card-elevated` for cards with shadows
- `focus:ring-1` instead of `focus:ring-2`

---

## TESTING CHECKLIST

After updating each page:

### Visual Check
- [ ] Header is text-xl, not text-3xl
- [ ] Stats cards are compact (p-3, text-lg)
- [ ] No large icons with backgrounds
- [ ] Buttons are small (px-3 py-1.5)
- [ ] No hover effects remain
- [ ] Spacing is tight (mb-4, gap-3)
- [ ] Consistent with Dashboard style

### Functional Check
- [ ] All buttons still work
- [ ] Forms are still usable
- [ ] Search inputs work
- [ ] Filters work
- [ ] Modals open/close properly
- [ ] No console errors

### Cross-browser Check
- [ ] Works on Chrome
- [ ] Works on Firefox
- [ ] Works on Edge
- [ ] Responsive on different screen sizes

### Performance Check
- [ ] Page loads quickly
- [ ] No lag on interactions
- [ ] Smooth scrolling
- [ ] Fast search/filter

---

## FILE PRIORITY ORDER

1. **Inventory.tsx** - Most used after POS
2. **Sales.tsx** - Sales history view
3. **Customers.tsx** - Customer management
4. **Expenses.tsx** - Expense tracking
5. **Employees.tsx** - Team management
6. **Reports.tsx** - Analytics view
7. **AIInsights.tsx** - AI features
8. **Branches.tsx** - Multi-branch (huge plan)
9. **AdminPanel.tsx** - Settings

---

## QUICK REFERENCE

### Dashboard Pattern Example
See: `client/pages/Dashboard.tsx`

### POS Pattern Example  
See: `client/pages/POS.tsx`

### Global Styles
See: `client/global.css`

### Style Guide
See: `UI_STYLE_GUIDE.md`
