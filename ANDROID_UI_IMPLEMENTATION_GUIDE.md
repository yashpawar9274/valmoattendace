# Android Material Design Implementation Guide

## Quick Start - Testing the New UI

### 1. Run the Development Server
```bash
npm run dev
# or
bun run dev
```

### 2. View the App
- Open `http://localhost:5173` in your browser
- Use DevTools responsive design mode to test mobile sizes

### 3. Test Navigation
- Click items in the **bottom navigation bar** at the bottom of the screen
- Click the **menu button** (hamburger icon) in the header to access additional options
- Toggle language in the header

---

## Component Architecture

### Layout Structure
```
DashboardLayout (Flex Column)
├── Header (Material Design App Bar)
├── Main Content Area (flex-1, overflow-auto)
│   └── Outlet (Route-specific page)
└── BottomNavigation (Fixed at bottom)
```

### Navigation Hierarchy
```
Bottom Navigation (Primary - Always visible)
├── Dashboard
├── Attendance
├── Leaves
├── Salary
└── Profile

More Menu / Drawer (Secondary - Via Header Menu)
├── Staff Management
├── Routes
├── Reports
└── Settings
```

---

## Material Design Pattern Reference

### 1. Card Styling Pattern
**Before (Shadcn Card):**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

**After (Material Design):**
```tsx
<div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
  <div className="bg-blue-50 px-4 py-3 border-b border-blue-200">
    <h3 className="font-semibold text-blue-900">Title</h3>
  </div>
  <div className="p-4">
    {/* Content */}
  </div>
</div>
```

### 2. Stat Card Pattern
```tsx
<div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
  <div className="p-4">
    <div className="flex items-center justify-between mb-2">
      <p className="text-xs font-medium text-gray-600 uppercase">Title</p>
      <Icon className="h-5 w-5 text-gray-400" />
    </div>
    <div className="text-2xl font-bold text-gray-900">{value}</div>
  </div>
</div>
```

### 3. Header Pattern
```tsx
<header className="h-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 sm:px-6 flex items-center justify-between">
  {/* Left: Title */}
  {/* Right: Action buttons */}
</header>
```

### 4. Status Badge Pattern
```tsx
<Badge className={`text-xs font-medium ${
  status === "present" ? "bg-green-100 text-green-800" :
  status === "late" ? "bg-yellow-100 text-yellow-800" :
  "bg-red-100 text-red-800"
}`}>
  {status}
</Badge>
```

---

## Applying Material Design to New Pages

### Step-by-Step Guide

#### Step 1: Update Page Header
Replace this:
```tsx
<div>
  <h1 className="text-3xl font-bold">Page Title</h1>
  <p className="text-muted-foreground">Subtitle</p>
</div>
```

With this:
```tsx
<div className="bg-gradient-to-r from-[COLOR]-600 to-[COLOR]-700 text-white px-4 py-6 rounded-b-xl shadow-lg -mx-4 -mt-4 mb-4">
  <h1 className="text-2xl font-bold mb-1">Page Title</h1>
  <p className="text-[COLOR]-100">Subtitle</p>
</div>
```

Replace `[COLOR]` with: blue, green, orange, purple, red, etc.

#### Step 2: Convert Cards
Replace all `<Card>` components with the Material Design div pattern (see above)

#### Step 3: Update Colors
- Header accents: Use color-specific gradients
- Card headers: Use tinted backgrounds (e.g., `bg-blue-50`, `border-blue-200`)
- Badges: Use semantic colors

#### Step 4: Add Hover States
```tsx
className="... hover:shadow-md hover:bg-gray-50 transition-all duration-200"
```

#### Step 5: Responsive Adjustments
```tsx
className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
```

---

## Color Reference for Different Sections

### By Feature
| Feature | Primary | Light Background | Dark Text |
|---------|---------|-----------------|-----------|
| Dashboard | Blue | `bg-blue-50` | `text-blue-900` |
| Attendance | Green | `bg-green-50` | `text-green-900` |
| Leaves | Purple | `bg-purple-50` | `text-purple-900` |
| Salary | Orange | `bg-orange-50` | `text-orange-900` |
| Settings | Gray | `bg-gray-50` | `text-gray-900` |
| Admin/Approval | Red | `bg-red-50` | `text-red-900` |

### Status Colors
```tsx
const statusColors = {
  present: "bg-green-100 text-green-800",
  late: "bg-yellow-100 text-yellow-800",
  half_day: "bg-blue-100 text-blue-800",
  absent: "bg-red-100 text-red-800",
  pending: "bg-orange-100 text-orange-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800"
}
```

---

## Tailwind Classes Quick Reference

### Spacing Scale (Material Design)
- `p-2`: Small padding (8px)
- `p-3`: Medium padding (12px)
- `p-4`: Standard padding (16px)
- `p-6`: Large padding (24px)

### Gap Scale
- `gap-2`: 8px
- `gap-3`: 12px
- `gap-4`: 16px

### Shadow Scale (Elevation)
- `shadow-sm`: Subtle elevation
- `shadow-md`: Medium elevation (hover state)
- `shadow-lg`: High elevation (app bar)

### Border Radius
- `rounded-lg`: 8px (cards, buttons)
- `rounded-xl`: 12px (headers)

### Typography
- `text-xs`: 12px (labels, metadata)
- `text-sm`: 14px (body, descriptions)
- `font-semibold`: 600 weight (headers)
- `font-bold`: 700 weight (values)
- `font-medium`: 500 weight (labels)

---

## Testing Checklist

### Navigation
- [ ] Bottom nav shows correct items
- [ ] Active state highlights properly
- [ ] More menu works on admin/supervisor accounts
- [ ] Clicking nav items navigates correctly

### Visual
- [ ] Headers display gradient correctly
- [ ] Cards have proper shadows
- [ ] Status badges show correct colors
- [ ] Hover states work smoothly
- [ ] Text is readable on all backgrounds

### Responsive
- [ ] Mobile (< 640px) - bottom nav essential
- [ ] Tablet (640px - 1024px) - good spacing
- [ ] Desktop (> 1024px) - proper layout
- [ ] No horizontal scrolling on mobile

### Functionality
- [ ] All data displays correctly
- [ ] Forms work properly
- [ ] Buttons are clickable
- [ ] Dialogs/modals appear correctly

---

## Customization

### Change Primary Color
Update in `src/components/layout/Header.tsx`:
```tsx
className="h-16 bg-gradient-to-r from-[NEW_COLOR]-600 to-[NEW_COLOR]-700"
```

### Change Bottom Navigation Color
Update in `src/components/layout/BottomNavigation.tsx`:
```tsx
className={cn(
  // ...
  isActive
    ? "text-[NEW_COLOR]-600"
    : "text-gray-600 hover:text-[NEW_COLOR]-500"
)}
```

### Add New Navigation Item
In `BottomNavigation.tsx`, add to `navItems` array:
```tsx
{ 
  icon: IconName, 
  labelKey: "translationKey", 
  href: "/path", 
  roles: ["admin", "supervisor", "staff"] 
}
```

---

## Common Issues & Solutions

### Issue: Bottom nav overlaps content
**Solution:** Ensure main content has `pb-20` (padding-bottom: 5rem)

### Issue: Header text not visible
**Solution:** Check gradient colors have enough contrast. Use blue-600 to blue-700 or similar contrasting colors

### Issue: Cards look flat
**Solution:** Add `shadow-sm border border-gray-200` to card divs

### Issue: Mobile layout broken
**Solution:** Check responsive grid classes: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

### Issue: Icons don't match theme
**Solution:** Ensure all icons from Lucide React (consistent library)

---

## Performance Tips

1. **Use `transition-all duration-200`** for smooth interactions
2. **Lazy load** non-critical pages
3. **Memoize** frequently rendered components
4. **Use proper image sizes** for mobile
5. **Keep animation simple** on mobile devices

---

## Accessibility Checklist

- [ ] All buttons have proper `aria-` attributes
- [ ] Color not the only indicator (use icons/text too)
- [ ] Touch targets minimum 44x44px (our 64px is good)
- [ ] Proper heading hierarchy (`h1` > `h2` > `h3`)
- [ ] Form labels associated with inputs
- [ ] Navigation landmarks properly marked

---

## Next Steps for Full Mobile Optimization

1. **Add more animations** (Material Design transitions)
2. **Implement Material Design bottom sheet** for complex menus
3. **Add swipe gestures** (React Gesture Responder)
4. **Improve loading states** with skeleton screens
5. **Add haptic feedback** (if supported by device)
6. **Implement PWA features** (service workers, offline support)

---

## Resources

- [Material Design Guidelines](https://material.io/design)
- [Material Design for Mobile](https://material.io/design/platform-guidance/android-bars.html)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev)
- [Shadcn/ui Components](https://ui.shadcn.com)

---

## Support

For questions about Material Design patterns or Android UI conventions, refer to the official Material Design documentation at material.io
