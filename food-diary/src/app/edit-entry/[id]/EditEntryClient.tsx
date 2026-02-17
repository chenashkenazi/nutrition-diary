'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FoodItem, DailyEntry } from '@/types';
import { updateTodayEntry } from '@/lib/storage';

interface EditEntryClientProps {
  entry: DailyEntry;
  food: FoodItem;
}

export default function EditEntryClient({ entry, food }: EditEntryClientProps) {
  const router = useRouter();
  const [editAmount, setEditAmount] = useState(entry.amount.toString());
  const [editAmountType, setEditAmountType] = useState<'grams' | 'servings'>(entry.amountType);

  const editPreview = (() => {
    if (!editAmount) return null;
    const amountNum = parseFloat(editAmount);
    if (isNaN(amountNum) || amountNum <= 0) return null;
    const grams = editAmountType === 'grams' ? amountNum : amountNum * (food.servingSize || 0);
    const m = grams / 100;
    return {
      calories: Math.round(food.caloriesPer100g * m),
      protein: Math.round(food.proteinPer100g * m * 10) / 10,
      fat: Math.round(food.fatPer100g * m * 10) / 10,
      carbs: Math.round(food.carbsPer100g * m * 10) / 10,
    };
  })();

  const handleSave = async () => {
    const amountNum = parseFloat(editAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('אנא הזן כמות תקינה');
      return;
    }
    await updateTodayEntry(entry.id, { amountType: editAmountType, amount: amountNum });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white z-10 px-4 py-4 flex items-center gap-3 shadow-sm shadow-black/5">
        <button
          onClick={() => router.push('/')}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
        >
          →
        </button>
        <h1 className="text-lg font-bold text-gray-800">עריכת כמות</h1>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Food name */}
        <div className="bg-gray-100 p-4 rounded-2xl">
          <div className="font-semibold text-gray-800">{food.name}</div>
          <div className="text-sm text-gray-400 mt-1">
            {food.caloriesPer100g} קלוריות ל-100 גרם
          </div>
        </div>

        {/* Amount type toggle */}
        {food.servingSize && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditAmountType('servings')}
              className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                editAmountType === 'servings'
                  ? 'bg-gray-600 text-white shadow-lg shadow-gray-600/20'
                  : 'bg-white text-gray-500 hover:bg-gray-100 shadow-sm shadow-black/5'
              }`}
            >
              {food.servingLabel || 'מנות'}
            </button>
            <button
              onClick={() => setEditAmountType('grams')}
              className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                editAmountType === 'grams'
                  ? 'bg-gray-600 text-white shadow-lg shadow-gray-600/20'
                  : 'bg-white text-gray-500 hover:bg-gray-100 shadow-sm shadow-black/5'
              }`}
            >
              גרמים
            </button>
          </div>
        )}

        {/* Amount input */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">
            {editAmountType === 'grams' ? 'כמות בגרמים' : `כמה ${food.servingLabel || 'מנות'}?`}
          </label>
          <input
            type="number"
            value={editAmount}
            onChange={(e) => setEditAmount(e.target.value)}
            className="w-full p-3.5 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-300 shadow-sm shadow-black/5"
            autoFocus
            step="0.1"
            min="0"
          />
          {editAmountType === 'servings' && food.servingSize && (
            <div className="text-xs text-gray-400 mt-1.5">מנה אחת = {food.servingSize} גרם</div>
          )}
        </div>

        {/* Preview */}
        {editPreview && (
          <div className="bg-gray-100 rounded-2xl p-4">
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-gray-700">{editPreview.calories}</div>
                <div className="text-[10px] text-gray-400">קלוריות</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-blue-500">{editPreview.protein}g</div>
                <div className="text-[10px] text-gray-400">חלבון</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-rose-400">{editPreview.fat}g</div>
                <div className="text-[10px] text-gray-400">שומן</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-500">{editPreview.carbs}g</div>
                <div className="text-[10px] text-gray-400">פחמימות</div>
              </div>
            </div>
          </div>
        )}

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={!editAmount || parseFloat(editAmount) <= 0}
          className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-gray-600/20 disabled:shadow-none"
        >
          שמור שינויים
        </button>
      </div>
    </div>
  );
}
