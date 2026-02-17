import { NextResponse } from 'next/server';
import { db } from '@/db';
import { foodItems } from '@/db/schema';

export async function GET() {
  const foods = await db.select().from(foodItems);
  return NextResponse.json(foods);
}

export async function POST(request: Request) {
  const body = await request.json();
  const [food] = await db.insert(foodItems).values({
    name: body.name,
    caloriesPer100g: body.caloriesPer100g,
    proteinPer100g: body.proteinPer100g,
    fatPer100g: body.fatPer100g,
    carbsPer100g: body.carbsPer100g,
    servingSize: body.servingSize ?? null,
    servingLabel: body.servingLabel ?? null,
  }).returning();
  return NextResponse.json(food);
}
