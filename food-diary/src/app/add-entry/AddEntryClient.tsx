'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { nanoid } from 'nanoid';
import { FoodItem } from '@/types';
import { addTodayEntry } from '@/lib/storage';

interface AddEntryClientProps {
  initialFoods: FoodItem[];
}

export default function AddEntryClient({ initialFoods }: AddEntryClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [amountType, setAmountType] = useState<'grams' | 'servings'>('grams');
  const [amount, setAmount] = useState('');

  const filteredFoods = initialFoods.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setAmountType(food.servingSize ? 'servings' : 'grams');
  };

  const handleBack = () => {
    if (selectedFood) {
      setSelectedFood(null);
      setAmount('');
    } else {
      router.push('/');
    }
  };

  const calculatePreview = () => {
    if (!selectedFood || !amount) return null;

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) return null;

    let grams: number;
    if (amountType === 'grams') {
      grams = amountNum;
    } else {
      grams = amountNum * (selectedFood.servingSize || 0);
    }

    const multiplier = grams / 100;

    return {
      calories: Math.round(selectedFood.caloriesPer100g * multiplier),
      protein: Math.round(selectedFood.proteinPer100g * multiplier * 10) / 10,
      fat: Math.round(selectedFood.fatPer100g * multiplier * 10) / 10,
      carbs: Math.round(selectedFood.carbsPer100g * multiplier * 10) / 10,
    };
  };

  const handleAdd = async () => {
    if (!selectedFood || !amount) return;

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('אנא הזן כמות תקינה');
      return;
    }

    await addTodayEntry({
      id: nanoid(),
      foodId: selectedFood.id,
      amountType,
      amount: amountNum,
      timestamp: Date.now(),
    });

    router.push('/');
  };

  const preview = calculatePreview();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white z-10 px-4 py-4 flex items-center gap-3 shadow-sm shadow-black/5">
        <button
          onClick={handleBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
        >
          →
        </button>
        <h1 className="text-lg font-bold text-gray-800">הוסף מאכל</h1>
      </div>

      {/* Content */}
      <div className="p-5">
        {!selectedFood ? (
          <>
            <input
              type="text"
              placeholder="חפש מאכל..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3.5 bg-white border border-gray-100 rounded-2xl mb-4 focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-300 transition-shadow shadow-sm shadow-black/5"
              autoFocus
            />

            {filteredFoods.length === 0 ? (
              <div className="text-center text-gray-300 py-8">
                {initialFoods.length === 0 ? 'אין מאכלים במאגר. הוסף מאכלים דרך מאגר המזון.' : 'לא נמצאו תוצאות'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => handleFoodSelect(food)}
                    className="w-full text-right p-4 bg-white rounded-2xl hover:bg-gray-100 transition-colors shadow-sm shadow-black/5 border border-gray-50"
                  >
                    <div className="font-medium text-gray-700">{food.name}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {food.caloriesPer100g} קלוריות ל-100 גרם
                    </div>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-blue-50 text-blue-400 px-2 py-0.5 rounded-lg">ח: {food.proteinPer100g}g</span>
                      <span className="text-xs bg-rose-50 text-rose-400 px-2 py-0.5 rounded-lg">ש: {food.fatPer100g}g</span>
                      <span className="text-xs bg-amber-50 text-amber-500 px-2 py-0.5 rounded-lg">פ: {food.carbsPer100g}g</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="bg-gray-100 p-4 rounded-2xl mb-4">
              <div className="font-semibold text-gray-800">{selectedFood.name}</div>
              <div className="text-sm text-gray-400 mt-1">
                {selectedFood.caloriesPer100g} קלוריות ל-100 גרם
              </div>
            </div>

            {/* Amount Type Selection */}
            {selectedFood.servingSize && (
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setAmountType('servings')}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                    amountType === 'servings'
                      ? 'bg-gray-600 text-white shadow-lg shadow-gray-400/20'
                      : 'bg-white text-gray-500 hover:bg-gray-100 shadow-sm shadow-black/5'
                  }`}
                >
                  {selectedFood.servingLabel || 'מנות'}
                </button>
                <button
                  onClick={() => setAmountType('grams')}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                    amountType === 'grams'
                      ? 'bg-gray-600 text-white shadow-lg shadow-gray-400/20'
                      : 'bg-white text-gray-500 hover:bg-gray-100 shadow-sm shadow-black/5'
                  }`}
                >
                  גרמים
                </button>
              </div>
            )}

            {/* Amount Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-500 mb-2">
                {amountType === 'grams' ? 'כמות בגרמים' : `כמה ${selectedFood.servingLabel || 'מנות'}?`}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full p-3.5 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-300 placeholder-gray-300 shadow-sm shadow-black/5"
                autoFocus
                step="0.1"
                min="0"
              />
              {amountType === 'servings' && selectedFood.servingSize && (
                <div className="text-xs text-gray-400 mt-1.5">מנה אחת = {selectedFood.servingSize} גרם</div>
              )}
            </div>

            {/* Preview */}
            {preview && (
              <div className="bg-gray-100 rounded-2xl p-4 mb-4">
                <div className="text-xs font-medium text-gray-400 mb-2">תצוגה מקדימה:</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-2xl font-bold text-gray-700">{preview.calories}</div>
                    <div className="text-xs text-gray-400">קלוריות</div>
                  </div>
                  <div className="text-sm text-gray-500 space-y-1">
                    <div>חלבון: {preview.protein}g</div>
                    <div>שומן: {preview.fat}g</div>
                    <div>פחמימות: {preview.carbs}g</div>
                  </div>
                </div>
              </div>
            )}

            {/* Add Button */}
            <button
              onClick={handleAdd}
              disabled={!amount || parseFloat(amount) <= 0}
              className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-gray-400/20 disabled:shadow-none"
            >
              הוסף
            </button>
          </>
        )}
      </div>
    </div>
  );
}
