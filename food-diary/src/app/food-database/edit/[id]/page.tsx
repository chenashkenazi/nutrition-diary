import { getFoodById } from '@/lib/data';
import { redirect } from 'next/navigation';
import EditFoodClient from './EditFoodClient';

export const dynamic = 'force-dynamic';

export default async function EditFoodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const food = await getFoodById(id);
  if (!food) redirect('/food-database');
  return <EditFoodClient food={food} />;
}
