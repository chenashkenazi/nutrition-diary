'use client';

import { useState, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { FoodItem, DailyEntry } from '@/types';
import { getFoodDatabase, addTodayEntry } from '@/lib/storage';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFoodAdded: () => void;
}

export default function AddFoodModal({ isOpen, onClose, onFoodAdded }: AddFoodModalProps) {
  const [foodDatabase, setFoodDatabase] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [amountType, setAmountType] = useState<'grams' | 'servings'>('grams');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFoodDatabase(getFoodDatabase());
      setSearchQuery('');
      setSelectedFood(null);
      setAmount('');
      setAmountType('grams');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredFoods = foodDatabase.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setAmountType(food.servingSize ? 'servings' : 'grams');
  };

  const handleBack = () => {
    setSelectedFood(null);
    setAmount('');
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

  const handleAdd = () => {
    if (!selectedFood || !amount) return;

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('אנא הזן כמות תקינה');
      return;
    }

    const entry: DailyEntry = {
      id: nanoid(),
      foodId: selectedFood.id,
      amountType,
      amount: amountNum,
      timestamp: Date.now(),
    };

    addTodayEntry(entry);
    onFoodAdded();
  };

  const preview = calculatePreview();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-lg rounded-t-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">הוסף מאכל</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl w-8 h-8">
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {!selectedFood ? (
            // Food Selection
            <>
              <input
                type="text"
                placeholder="חפש מאכל..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                autoFocus
              />

              {filteredFoods.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  {foodDatabase.length === 0 ? 'אין מאכלים במאגר. הוסף מאכלים דרך מאגר המזון.' : 'לא נמצאו תוצאות'}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFoods.map((food) => (
                    <button
                      key={food.id}
                      onClick={() => handleFoodSelect(food)}
                      className="w-full text-right p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="font-medium text-gray-800">{food.name}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {food.caloriesPer100g} קלוריות ל-100 גרם • ח: {food.proteinPer100g}g • ש: {food.fatPer100g}g • פ:{' '}
                        {food.carbsPer100g}g
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            // Amount Input
            <>
              <button
                onClick={handleBack}
                className="text-green-600 hover:text-green-700 mb-4 flex items-center gap-1"
              >
                ← חזור
              </button>

              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="font-semibold text-lg text-gray-800">{selectedFood.name}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {selectedFood.caloriesPer100g} קלוריות ל-100 גרם
                </div>
              </div>

              {/* Amount Type Selection */}
              {selectedFood.servingSize && (
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => setAmountType('servings')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      amountType === 'servings'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {selectedFood.servingLabel || 'מנות'}
                  </button>
                  <button
                    onClick={() => setAmountType('grams')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      amountType === 'grams'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    גרמים
                  </button>
                </div>
              )}

              {/* Amount Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {amountType === 'grams' ? 'כמות בגרמים' : `כמה ${selectedFood.servingLabel || 'מנות'}?`}
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  autoFocus
                  step="0.1"
                  min="0"
                />
                {amountType === 'servings' && selectedFood.servingSize && (
                  <div className="text-sm text-gray-500 mt-1">מנה אחת = {selectedFood.servingSize} גרם</div>
                )}
              </div>

              {/* Preview */}
              {preview && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">תצוגה מקדימה:</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-2xl font-bold text-green-600">{preview.calories}</div>
                      <div className="text-xs text-gray-500">קלוריות</div>
                    </div>
                    <div className="text-sm text-gray-700 space-y-1">
                      <div>חלבון: {preview.protein}g</div>
                      <div>שומן: {preview.fat}g</div>
                      <div>פחמימות: {preview.carbs}g</div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {selectedFood && (
          <div className="p-4 border-t">
            <button
              onClick={handleAdd}
              disabled={!amount || parseFloat(amount) <= 0}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
            >
              הוסף
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
