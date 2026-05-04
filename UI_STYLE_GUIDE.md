# UI Style Guide - Minimal Dashboard Pattern

## Header Pattern
```tsx
<div className="mb-4">
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-xl font-semibold">Page Title</h1>
      <p className="text-xs text-muted-foreground mt-0.5">Brief description</p>
    </div>
    {/* Optional action button */}
    <button className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium">
      Action
    </button>
  </div>
</div>
```

## Stats Cards Pattern
```tsx
<div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
  <div className="card-elevated p-3">
    <div className="flex items-center justify-between mb-1">
      <p className="text-[10px] text-muted-foreground uppercase">LABEL</p>
      <Icon className="w-3 h-3 text-muted-foreground" />
    </div>
    <p className="text-lg font-semibold">Value</p>
    <p className="text-[10px] text-muted-foreground mt-1">Subtext</p>
  </div>
</div>
```

## Search Input Pattern
```tsx
<div className="relative sm:w-56">
  <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
  <input
    type="text"
    placeholder="Search..."
    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
  />
</div>
```

## Filter Buttons Pattern
```tsx
<div className="flex gap-1.5">
  {["all", "today", "week"].map((filter) => (
    <button
      key={filter}
      className={`px-3 py-1.5 rounded-md text-xs font-medium ${
        active === filter
          ? "bg-primary text-primary-foreground"
          : "bg-secondary text-secondary-foreground"
      }`}
    >
      {filter}
    </button>
  ))}
</div>
```

## Card/List Item Pattern
```tsx
<div className="card-elevated">
  <div className="divide-y divide-border">
    {items.map((item) => (
      <div key={item.id} className="p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.detail}</p>
          </div>
          <p className="text-sm font-semibold">Rs {item.value}</p>
        </div>
      </div>
    ))}
  </div>
</div>
```

## Button Sizes
- **Primary Action**: `px-3 py-1.5 text-sm rounded-md`
- **Small Icon Button**: `p-1.5 rounded-md`
- **Filter Button**: `px-3 py-1.5 text-xs rounded-md`

## Icon Sizes
- **Header Icons**: `w-4 h-4`
- **Card Icons**: `w-3 h-3`
- **Button Icons**: `w-3.5 h-3.5`

## Text Sizes
- **Page Title**: `text-xl font-semibold`
- **Card Value**: `text-lg font-semibold`
- **Item Title**: `text-sm font-medium`
- **Labels**: `text-[10px] uppercase`
- **Descriptions**: `text-xs text-muted-foreground`

## Spacing
- **Page Container**: `px-6 py-4` (set in global.css)
- **Header Margin**: `mb-4`
- **Section Gap**: `gap-3` or `gap-4`
- **Card Padding**: `p-3`
- **List Item Padding**: `p-3`

## Key Principles
1. **No hover effects** - Remove all `hover:` and `transition` classes
2. **Minimal shadows** - Use `card-elevated` class only
3. **Compact spacing** - Use smaller padding and margins
4. **Small text** - xs, text-xs, text-[10px]
5. **No gradients** - Simple solid colors
6. **No rounded-lg** - Use rounded-md
7. **Consistent borders** - border-border
8. **Fast loading** - Minimal animations
