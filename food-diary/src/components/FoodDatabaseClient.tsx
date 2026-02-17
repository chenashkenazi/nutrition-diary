'use client';

import { useState } from 'react';
import { FoodItem } from '@/types';
import { deleteFood } from '@/lib/storage';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface FoodDatabaseClientProps {
  initialFoods: FoodItem[];
}

export default function FoodDatabaseClient({ initialFoods }: FoodDatabaseClientProps) {
  const router = useRouter();
  const [foods, setFoods] = useState<FoodItem[]>(initialFoods);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDelete = async (food: FoodItem) => {
    if (confirm(`האם אתה בטוח שברצונך למחוק את "${food.name}"?`)) {
      await deleteFood(food.id);
      setFoods(prev => prev.filter(f => f.id !== food.id));
    }
  };

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-2xl mx-auto p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-800">מאגר מזון</h1>
        <div className="flex gap-2">
<Link
            href="/food-database/add"
            className="bg-primary-green hover:bg-dark-green text-white px-4 py-2.5 rounded-xl font-medium transition-all active:scale-[0.97] flex items-center gap-1 shadow-lg shadow-gray-400/20"
          >
            <span className="text-lg leading-none">+</span>
            הוסף
          </Link>
        </div>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="חפש מאכל..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-3.5 bg-white border border-gray-100 rounded-2xl mb-5 focus:outline-none focus:ring-2 focus:ring-gray-300 shadow-sm shadow-black/5 placeholder-gray-300 transition-shadow"
      />

      {/* Food List */}
      {filteredFoods.length === 0 ? (
        <div className="text-center text-gray-300 py-16">
          {foods.length === 0 ? 'אין מאכלים במאגר. התחל להוסיף!' : 'לא נמצאו תוצאות'}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredFoods.map((food) => (
            <div
              key={food.id}
              className="bg-white rounded-2xl shadow-sm shadow-black/5 p-4 hover:shadow-md hover:shadow-black/5 transition-all border border-gray-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-base text-gray-800">{food.name}</h3>
                  <div className="text-sm text-gray-400 mt-1">
                    {food.caloriesPer100g} קלוריות ל-100 גרם
                  </div>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-blue-50 text-blue-400 px-2 py-0.5 rounded-lg">ח: {food.proteinPer100g}g</span>
                    <span className="text-xs bg-rose-50 text-rose-400 px-2 py-0.5 rounded-lg">ש: {food.fatPer100g}g</span>
                    <span className="text-xs bg-amber-50 text-amber-500 px-2 py-0.5 rounded-lg">פ: {food.carbsPer100g}g</span>
                  </div>
                  {food.servingSize && (
                    <div className="text-xs text-gray-300 mt-1.5">
                      מנה: {food.servingSize}g {food.servingLabel && `(${food.servingLabel})`}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 mr-3">
                  <Link
                    href={`/food-database/edit/${food.id}`}
                    className="text-gray-600 hover:bg-gray-100 px-3 py-1.5 rounded-xl text-sm transition-colors"
                  >
                    ערוך
                  </Link>
                  <button
                    onClick={() => handleDelete(food)}
                    className="text-gray-300 hover:text-red-400 hover:bg-red-50 px-3 py-1.5 rounded-xl text-sm transition-colors"
                  >
                    מחק
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
