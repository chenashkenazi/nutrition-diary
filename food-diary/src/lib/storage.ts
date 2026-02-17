import { FoodItem, DailyEntry, SavedDay } from '@/types';

// Food Database
export async function getFoodDatabase(): Promise<FoodItem[]> {
  const res = await fetch('/api/foods');
  if (!res.ok) return [];
  return res.json();
}

export async function addFood(food: Omit<FoodItem, 'id'> & { id?: string }): Promise<FoodItem> {
  const res = await fetch('/api/foods', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(food),
  });
  return res.json();
}

export async function updateFood(updatedFood: FoodItem): Promise<FoodItem> {
  const res = await fetch(`/api/foods/${updatedFood.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedFood),
  });
  return res.json();
}

export async function deleteFood(foodId: string): Promise<void> {
  await fetch(`/api/foods/${foodId}`, { method: 'DELETE' });
}

// Today's Entries
export async function getTodayEntries(): Promise<DailyEntry[]> {
  const res = await fetch('/api/entries');
  if (!res.ok) return [];
  return res.json();
}

export async function addTodayEntry(entry: Omit<DailyEntry, 'id'> & { id?: string }): Promise<DailyEntry> {
  const res = await fetch('/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  return res.json();
}

export async function updateTodayEntry(entryId: string, data: { amountType: string; amount: number }): Promise<DailyEntry> {
  const res = await fetch(`/api/entries/${entryId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteTodayEntry(entryId: string): Promise<void> {
  await fetch(`/api/entries/${entryId}`, { method: 'DELETE' });
}

export async function clearTodayEntries(): Promise<void> {
  await fetch('/api/entries', { method: 'DELETE' });
}

// Saved Days
export async function getSavedDays(): Promise<SavedDay[]> {
  const res = await fetch('/api/saved-days');
  if (!res.ok) return [];
  return res.json();
}

export async function addSavedDay(day: SavedDay): Promise<void> {
  await fetch('/api/saved-days', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(day),
  });
}

export async function deleteSavedDay(dayId: string): Promise<void> {
  await fetch(`/api/saved-days/${dayId}`, { method: 'DELETE' });
}

// Seed Data Import
export async function importSeedData(): Promise<void> {
  await fetch('/api/foods/seed', { method: 'POST' });
}

export async function importSeedDataManual(): Promise<number> {
  const { seedFoods } = await import('./seedData');
  let count = 0;
  for (const food of seedFoods) {
    await addFood(food);
    count++;
  }
  return count;
}
