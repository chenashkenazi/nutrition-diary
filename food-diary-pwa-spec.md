# Food Diary PWA — Full Specification

## Overview

Build a **Progressive Web App (PWA)** using **Next.js 14+ (App Router)** with **TypeScript** and **Tailwind CSS**. The app is a personal food diary for tracking daily calorie and macronutrient intake. The entire UI must be in **Hebrew (RTL layout)**.

The app must be installable on both desktop (Chrome) and iPhone (Safari "Add to Home Screen"), and work fully offline.

## Tech Stack

- **Next.js 14+** with App Router
- **TypeScript**
- **Tailwind CSS** (with RTL support via `dir="rtl"` on the HTML element)
- **localStorage** for all data persistence (no backend, no database)
- **next-pwa** or **@serwist/next** for PWA/service worker support
- No authentication, no server, no API routes needed

## Data Models

### Food Item (the user's personal food database)

```typescript
interface FoodItem {
  id: string;               // unique ID (uuid or nanoid)
  name: string;             // Hebrew name, e.g. "אורז לבן"
  caloriesPer100g: number;
  proteinPer100g: number;   // grams
  fatPer100g: number;       // grams
  carbsPer100g: number;     // grams
  servingSize?: number;     // optional, in grams (e.g. 30g = 1 slice)
  servingLabel?: string;    // optional, e.g. "פרוסה", "כוס", "יחידה"
}
```

### Daily Entry (a food consumed today)

```typescript
interface DailyEntry {
  id: string;
  foodId: string;           // reference to FoodItem
  amountType: 'grams' | 'servings';  // how the user specified the amount
  amount: number;           // either grams or number of servings
  timestamp: number;        // when it was added
}
```

### Saved Day

```typescript
interface SavedDay {
  id: string;
  date: string;             // ISO date string, e.g. "2025-02-14"
  label?: string;           // optional user label
  entries: DailyEntry[];
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
}
```

## Storage (localStorage)

- `foodDatabase` — array of `FoodItem[]` — persists forever
- `todayEntries` — array of `DailyEntry[]` — the current working day (not auto-saved, cleared manually by user or when they start a new day)
- `savedDays` — array of `SavedDay[]` — only days the user explicitly chose to save

## App Structure — 3 Main Tabs/Screens

Use a bottom tab navigation bar with 3 tabs:

### 1. 📋 היום שלי (My Day) — Main Screen

This is the primary screen the user sees on launch.

**Top section — Daily Summary:**
- Large display of total calories consumed today
- Breakdown bar or cards showing: protein (g), fat (g), carbs (g)
- Visual indicator (e.g. horizontal stacked bar or pie chart) showing macro percentage breakdown

**Middle section — Today's Food List:**
- Scrollable list of everything eaten today
- Each row shows: food name, amount (e.g. "150 גרם" or "2 פרוסות"), calories for that amount, and a delete (X) button
- If the list is empty, show a friendly message like "לא נוספו מאכלים עדיין"

**Bottom — Action Buttons:**
- Prominent "➕ הוסף מאכל" (Add Food) button — opens the add-food-to-day flow (see below)
- "💾 שמור את היום" (Save Day) button — saves the current day to `savedDays` with the current date and optionally a label. Show a confirmation toast/message.
- "🗑️ יום חדש" (New Day) button — clears today's entries after confirmation dialog

**Add Food to Day Flow (modal or slide-up sheet):**
1. Show a searchable list of foods from the user's food database (search by Hebrew name)
2. User taps a food item
3. A form appears asking for amount:
   - If the food has a serving size defined: show two options — enter grams OR enter number of servings (e.g. "כמה פרוסות?")
   - If no serving size: just show grams input
4. Show a live preview of the nutritional values for the entered amount
5. "הוסף" (Add) button confirms and adds to today's list
6. Return to My Day screen with updated totals

### 2. 🍎 מאגר מזון (Food Database)

A screen to manage the user's personal food database.

**Food List:**
- Searchable, scrollable list of all saved foods
- Each row shows: food name, calories per 100g, and a short macro summary
- Tap a food to edit it
- Swipe or button to delete (with confirmation)

**Add New Food button (top or floating):**
- Opens a form with fields:
  - שם המאכל (Food name) — required
  - קלוריות ל-100 גרם (Calories per 100g) — required
  - חלבון ל-100 גרם (Protein per 100g) — required
  - שומן ל-100 גרם (Fat per 100g) — required
  - פחמימות ל-100 גרם (Carbs per 100g) — required
  - גודל מנה בגרמים (Serving size in grams) — optional
  - תיאור מנה (Serving label, e.g. "פרוסה", "כוס") — optional
- Validate all numeric fields are >= 0
- Save adds to `foodDatabase` in localStorage

**Edit Food:**
- Same form, pre-filled with existing data
- Save updates the food in localStorage

### 3. 📅 ימים שמורים (Saved Days)

A screen showing all explicitly saved days.

**List of saved days:**
- Each row shows: date, optional label, total calories, macro summary
- Tap to view full details (expand or navigate to detail view showing all entries for that day)
- Delete button per saved day (with confirmation)

**If no saved days exist, show a message like "אין ימים שמורים"**

## UI/UX Requirements

- **RTL layout throughout** — set `dir="rtl"` on the root HTML element
- **Hebrew font** — use a clean sans-serif that supports Hebrew well (system font stack is fine, or use Google Fonts "Heebo" or "Assistant")
- **Mobile-first design** — must look great on iPhone screen sizes (375px-430px width)
- **Also usable on desktop** — responsive, max-width container centered on larger screens
- **Color scheme** — clean and modern. Suggestion: white background, green accent (#22c55e) for positive/add actions, soft cards with subtle shadows
- **Bottom tab bar** — fixed at the bottom, 3 tabs with icons and Hebrew labels
- **Smooth transitions** — use simple CSS transitions or framer-motion for modals/sheets
- **Touch-friendly** — all tap targets at least 44px, comfortable spacing
- **No external API calls** — everything works offline with localStorage

## PWA Requirements

- **manifest.json** with:
  - Hebrew app name: "יומן אוכל"
  - Short name: "יומן אוכל"
  - `display: "standalone"`
  - `dir: "rtl"`
  - `lang: "he"`
  - Theme color and background color matching the app
  - App icons in required sizes (generate simple placeholder icons)
- **Service Worker** — cache all assets for full offline support
- **Installable** on Chrome desktop and Safari iOS

## Calculation Logic

When displaying nutritional values for a daily entry:
- If `amountType === 'grams'`: `value = (amount / 100) * valuePer100g`
- If `amountType === 'servings'`: `gramsConsumed = amount * food.servingSize`, then calculate as above

Daily totals = sum of all entries' calculated values.

Macro percentage = each macro's calories / total calories:
- Protein: 4 cal/g
- Carbs: 4 cal/g
- Fat: 9 cal/g

## Important Notes

- Do NOT use any external nutrition API — all food data is manually entered by the user
- The "today" entries are meant to be temporary/working data. They are NOT auto-saved as a day record. Only when the user explicitly clicks "Save Day" does it persist to saved days.
- The food database persists forever in localStorage and is shared across days
- Keep the app simple, fast, and focused. No login, no settings page, no complex features.
- Prefer simple, clean components. Don't over-engineer.

## Deployment

The app should be deployable to **Vercel** with zero configuration (just `git push`).
