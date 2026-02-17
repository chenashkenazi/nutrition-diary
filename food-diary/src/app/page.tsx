import { getAllEntries, getAllFoods } from '@/lib/data';
import MyDayClient from '@/components/MyDayClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [entries, foods] = await Promise.all([getAllEntries(), getAllFoods()]);
  return <MyDayClient initialEntries={entries} initialFoods={foods} />;
}
