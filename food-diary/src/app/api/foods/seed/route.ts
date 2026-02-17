import { NextResponse } from 'next/server';
import { db } from '@/db';
import { foodItems } from '@/db/schema';
import { seedFoods } from '@/lib/seedData';
import { sql } from 'drizzle-orm';

export async function POST() {
  // First, clean up any duplicates that may already exist (keep the first inserted)
  await db.execute(sql`
    DELETE FROM food_items
    WHERE id NOT IN (
      SELECT MIN(id) FROM food_items GROUP BY name
    )
  `);

  const existing = await db.select().from(foodItems);
  if (existing.length > 0) {
    return NextResponse.json({ message: 'Database already has food items', count: existing.length });
  }

  const inserted = await db.insert(foodItems).values(
    seedFoods.map(food => ({
      name: food.name,
      caloriesPer100g: food.caloriesPer100g,
      proteinPer100g: food.proteinPer100g,
      fatPer100g: food.fatPer100g,
      carbsPer100g: food.carbsPer100g,
      servingSize: food.servingSize ?? null,
      servingLabel: food.servingLabel ?? null,
    }))
  ).onConflictDoNothing({ target: foodItems.name }).returning();

  return NextResponse.json({ message: `Seeded ${inserted.length} food items`, count: inserted.length });
}
