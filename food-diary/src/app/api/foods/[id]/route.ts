import { NextResponse } from 'next/server';
import { db } from '@/db';
import { foodItems } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const [food] = await db.update(foodItems)
    .set({
      name: body.name,
      caloriesPer100g: body.caloriesPer100g,
      proteinPer100g: body.proteinPer100g,
      fatPer100g: body.fatPer100g,
      carbsPer100g: body.carbsPer100g,
      servingSize: body.servingSize ?? null,
      servingLabel: body.servingLabel ?? null,
    })
    .where(eq(foodItems.id, id))
    .returning();
  return NextResponse.json(food);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(foodItems).where(eq(foodItems.id, id));
  return NextResponse.json({ success: true });
}
