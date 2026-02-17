import { pgTable, text, real, integer, bigint, uniqueIndex } from 'drizzle-orm/pg-core';
import { nanoid } from 'nanoid';

export const foodItems = pgTable('food_items', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  name: text('name').notNull().unique(),
  caloriesPer100g: real('calories_per_100g').notNull(),
  proteinPer100g: real('protein_per_100g').notNull(),
  fatPer100g: real('fat_per_100g').notNull(),
  carbsPer100g: real('carbs_per_100g').notNull(),
  servingSize: real('serving_size'),
  servingLabel: text('serving_label'),
});

export const dailyEntries = pgTable('daily_entries', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  foodId: text('food_id').notNull().references(() => foodItems.id),
  amountType: text('amount_type').notNull(), // 'grams' | 'servings'
  amount: real('amount').notNull(),
  timestamp: bigint('timestamp', { mode: 'number' }).notNull(),
});

export const savedDays = pgTable('saved_days', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  date: text('date').notNull(),
  label: text('label'),
  totalCalories: real('total_calories').notNull(),
  totalProtein: real('total_protein').notNull(),
  totalFat: real('total_fat').notNull(),
  totalCarbs: real('total_carbs').notNull(),
});

export const savedDayEntries = pgTable('saved_day_entries', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  savedDayId: text('saved_day_id').notNull().references(() => savedDays.id, { onDelete: 'cascade' }),
  foodId: text('food_id').notNull().references(() => foodItems.id),
  amountType: text('amount_type').notNull(),
  amount: real('amount').notNull(),
  timestamp: bigint('timestamp', { mode: 'number' }).notNull(),
});
