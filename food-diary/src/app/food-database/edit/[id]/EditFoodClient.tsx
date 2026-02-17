'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FoodItem } from '@/types';
import { updateFood } from '@/lib/storage';

interface EditFoodClientProps {
  food: FoodItem;
}

export default function EditFoodClient({ food }: EditFoodClientProps) {
  const router = useRouter();
  const [name, setName] = useState(food.name);
  const [caloriesPer100g, setCaloriesPer100g] = useState(food.caloriesPer100g.toString());
  const [proteinPer100g, setProteinPer100g] = useState(food.proteinPer100g.toString());
  const [fatPer100g, setFatPer100g] = useState(food.fatPer100g.toString());
  const [carbsPer100g, setCarbsPer100g] = useState(food.carbsPer100g.toString());
  const [servingSize, setServingSize] = useState(food.servingSize?.toString() || '');
  const [servingLabel, setServingLabel] = useState(food.servingLabel || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('אנא הזן שם מאכל');
      return;
    }

    const calories = parseFloat(caloriesPer100g);
    const protein = parseFloat(proteinPer100g);
    const fat = parseFloat(fatPer100g);
    const carbs = parseFloat(carbsPer100g);

    if (isNaN(calories) || calories < 0) { alert('אנא הזן קלוריות תקינות'); return; }
    if (isNaN(protein) || protein < 0) { alert('אנא הזן חלבון תקין'); return; }
    if (isNaN(fat) || fat < 0) { alert('אנא הזן שומן תקין'); return; }
    if (isNaN(carbs) || carbs < 0) { alert('אנא הזן פחמימות תקינות'); return; }

    const serving = servingSize ? parseFloat(servingSize) : undefined;
    if (servingSize && (isNaN(serving!) || serving! <= 0)) {
      alert('אנא הזן גודל מנה תקין');
      return;
    }

    await updateFood({
      id: food.id,
      name: name.trim(),
      caloriesPer100g: calories,
      proteinPer100g: protein,
      fatPer100g: fat,
      carbsPer100g: carbs,
      servingSize: serving,
      servingLabel: servingLabel.trim() || undefined,
    });

    router.push('/food-database');
  };

  const inputClass = "w-full p-3.5 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-300 shadow-sm shadow-black/5";

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white z-10 px-4 py-4 flex items-center gap-3 shadow-sm shadow-black/5">
        <button
          onClick={() => router.push('/food-database')}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
        >
          →
        </button>
        <h1 className="text-lg font-bold text-gray-800">ערוך מאכל</h1>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1.5">שם המאכל *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="לדוגמה: אורז לבן"
            className={inputClass}
            required
          />
        </div>

        {/* Calories */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1.5">קלוריות ל-100 גרם *</label>
          <input
            type="number"
            value={caloriesPer100g}
            onChange={(e) => setCaloriesPer100g(e.target.value)}
            placeholder="0"
            step="0.1"
            min="0"
            className={inputClass}
            required
          />
        </div>

        {/* Macros Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">חלבון (גרם) *</label>
            <input
              type="number"
              value={proteinPer100g}
              onChange={(e) => setProteinPer100g(e.target.value)}
              placeholder="0"
              step="0.1"
              min="0"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">שומן (גרם) *</label>
            <input
              type="number"
              value={fatPer100g}
              onChange={(e) => setFatPer100g(e.target.value)}
              placeholder="0"
              step="0.1"
              min="0"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">פחמימות (גרם) *</label>
            <input
              type="number"
              value={carbsPer100g}
              onChange={(e) => setCarbsPer100g(e.target.value)}
              placeholder="0"
              step="0.1"
              min="0"
              className={inputClass}
              required
            />
          </div>
        </div>

        {/* Serving Size (Optional) */}
        <div className="pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-3">מידע על מנה (אופציונלי)</p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">גודל מנה (גרם)</label>
              <input
                type="number"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                placeholder="לדוגמה: 30"
                step="0.1"
                min="0"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">תיאור מנה</label>
              <input
                type="text"
                value={servingLabel}
                onChange={(e) => setServingLabel(e.target.value)}
                placeholder="לדוגמה: פרוסה"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-gray-400/20"
        >
          שמור שינויים
        </button>
      </form>
    </div>
  );
}
