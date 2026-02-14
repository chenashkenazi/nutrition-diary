import { FoodItem, DailyEntry, SavedDay } from '@/types';
import { seedFoods } from './seedData';
import { nanoid } from 'nanoid';

const FOOD_DB_KEY = 'foodDatabase';
const TODAY_ENTRIES_KEY = 'todayEntries';
const SAVED_DAYS_KEY = 'savedDays';
const SEED_IMPORTED_KEY = 'seedImported';

// Food Database
export function getFoodDatabase(): FoodItem[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(FOOD_DB_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveFoodDatabase(foods: FoodItem[]): void {
  localStorage.setItem(FOOD_DB_KEY, JSON.stringify(foods));
}

export function addFood(food: FoodItem): void {
  const foods = getFoodDatabase();
  foods.push(food);
  saveFoodDatabase(foods);
}

export function updateFood(updatedFood: FoodItem): void {
  const foods = getFoodDatabase();
  const index = foods.findIndex(f => f.id === updatedFood.id);
  if (index !== -1) {
    foods[index] = updatedFood;
    saveFoodDatabase(foods);
  }
}

export function deleteFood(foodId: string): void {
  const foods = getFoodDatabase();
  const filtered = foods.filter(f => f.id !== foodId);
  saveFoodDatabase(filtered);
}

// Today's Entries
export function getTodayEntries(): DailyEntry[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(TODAY_ENTRIES_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTodayEntries(entries: DailyEntry[]): void {
  localStorage.setItem(TODAY_ENTRIES_KEY, JSON.stringify(entries));
}

export function addTodayEntry(entry: DailyEntry): void {
  const entries = getTodayEntries();
  entries.push(entry);
  saveTodayEntries(entries);
}

export function deleteTodayEntry(entryId: string): void {
  const entries = getTodayEntries();
  const filtered = entries.filter(e => e.id !== entryId);
  saveTodayEntries(filtered);
}

export function clearTodayEntries(): void {
  localStorage.setItem(TODAY_ENTRIES_KEY, JSON.stringify([]));
}

// Saved Days
export function getSavedDays(): SavedDay[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(SAVED_DAYS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveSavedDays(days: SavedDay[]): void {
  localStorage.setItem(SAVED_DAYS_KEY, JSON.stringify(days));
}

export function addSavedDay(day: SavedDay): void {
  const days = getSavedDays();
  days.push(day);
  saveSavedDays(days);
}

export function deleteSavedDay(dayId: string): void {
  const days = getSavedDays();
  const filtered = days.filter(d => d.id !== dayId);
  saveSavedDays(filtered);
}

// Seed Data Import
export function importSeedData(): void {
  if (typeof window === 'undefined') return;

  const alreadyImported = localStorage.getItem(SEED_IMPORTED_KEY);
  if (alreadyImported) {
    console.log('Seed data already imported');
    return;
  }

  const existingFoods = getFoodDatabase();
  if (existingFoods.length > 0) {
    console.log('Food database already has data, skipping seed import');
    return;
  }

  // Add IDs to seed foods
  const foodsWithIds: FoodItem[] = seedFoods.map(food => ({
    ...food,
    id: nanoid(),
  }));

  saveFoodDatabase(foodsWithIds);
  localStorage.setItem(SEED_IMPORTED_KEY, 'true');
  console.log(`Successfully imported ${foodsWithIds.length} food items`);
}

export function resetSeedImport(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SEED_IMPORTED_KEY);
}
