import { db } from '@/db';
import { foodItems, dailyEntries, savedDays, savedDayEntries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { FoodItem, DailyEntry, SavedDay } from '@/types';

function mapFood(row: typeof foodItems.$inferSelect): FoodItem {
  return {
    ...row,
    servingSize: row.servingSize ?? undefined,
    servingLabel: row.servingLabel ?? undefined,
  };
}

function mapEntry(row: typeof dailyEntries.$inferSelect): DailyEntry {
  return {
    ...row,
    amountType: row.amountType as 'grams' | 'servings',
  };
}

export async function getAllFoods(): Promise<FoodItem[]> {
  const rows = await db.select().from(foodItems);
  return rows.map(mapFood);
}

export async function getFoodById(id: string): Promise<FoodItem | null> {
  const [row] = await db.select().from(foodItems).where(eq(foodItems.id, id));
  return row ? mapFood(row) : null;
}

export async function getAllEntries(): Promise<DailyEntry[]> {
  const rows = await db.select().from(dailyEntries);
  return rows.map(mapEntry);
}

export async function getEntryById(id: string): Promise<DailyEntry | null> {
  const [row] = await db.select().from(dailyEntries).where(eq(dailyEntries.id, id));
  return row ? mapEntry(row) : null;
}

export async function getAllSavedDays(): Promise<SavedDay[]> {
  const days = await db.select().from(savedDays);
  const entries = await db.select().from(savedDayEntries);

  const result: SavedDay[] = days.map(day => ({
    ...day,
    label: day.label ?? undefined,
    entries: entries
      .filter(e => e.savedDayId === day.id)
      .map(({ savedDayId, ...rest }) => ({
        ...rest,
        amountType: rest.amountType as 'grams' | 'servings',
      })),
  }));

  result.sort((a, b) => b.date.localeCompare(a.date));
  return result;
}
