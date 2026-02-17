import { getAllFoods } from '@/lib/data';
import FoodDatabaseClient from '@/components/FoodDatabaseClient';

export const dynamic = 'force-dynamic';

export default async function FoodDatabasePage() {
  const foods = await getAllFoods();
  return <FoodDatabaseClient initialFoods={foods} />;
}
