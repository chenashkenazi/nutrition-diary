'use client';

import { useState, useEffect } from 'react';
import { FoodItem } from '@/types';

interface FoodFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (food: Omit<FoodItem, 'id'>) => void;
  initialFood?: FoodItem | null;
}

export default function FoodFormModal({ isOpen, onClose, onSave, initialFood }: FoodFormModalProps) {
  const [name, setName] = useState('');
  const [caloriesPer100g, setCaloriesPer100g] = useState('');
  const [proteinPer100g, setProteinPer100g] = useState('');
  const [fatPer100g, setFatPer100g] = useState('');
  const [carbsPer100g, setCarbsPer100g] = useState('');
  const [servingSize, setServingSize] = useState('');
  const [servingLabel, setServingLabel] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialFood) {
        setName(initialFood.name);
        setCaloriesPer100g(initialFood.caloriesPer100g.toString());
        setProteinPer100g(initialFood.proteinPer100g.toString());
        setFatPer100g(initialFood.fatPer100g.toString());
        setCarbsPer100g(initialFood.carbsPer100g.toString());
        setServingSize(initialFood.servingSize?.toString() || '');
        setServingLabel(initialFood.servingLabel || '');
      } else {
        setName('');
        setCaloriesPer100g('');
        setProteinPer100g('');
        setFatPer100g('');
        setCarbsPer100g('');
        setServingSize('');
        setServingLabel('');
      }
    }
  }, [isOpen, initialFood]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('אנא הזן שם מאכל');
      return;
    }

    const calories = parseFloat(caloriesPer100g);
    const protein = parseFloat(proteinPer100g);
    const fat = parseFloat(fatPer100g);
    const carbs = parseFloat(carbsPer100g);

    if (isNaN(calories) || calories < 0) {
      alert('אנא הזן קלוריות תקינות');
      return;
    }

    if (isNaN(protein) || protein < 0) {
      alert('אנא הזן חלבון תקין');
      return;
    }

    if (isNaN(fat) || fat < 0) {
      alert('אנא הזן שומן תקין');
      return;
    }

    if (isNaN(carbs) || carbs < 0) {
      alert('אנא הזן פחמימות תקינות');
      return;
    }

    const serving = servingSize ? parseFloat(servingSize) : undefined;
    if (servingSize && (isNaN(serving!) || serving! <= 0)) {
      alert('אנא הזן גודל מנה תקין');
      return;
    }

    const foodData: Omit<FoodItem, 'id'> = {
      name: name.trim(),
      caloriesPer100g: calories,
      proteinPer100g: protein,
      fatPer100g: fat,
      carbsPer100g: carbs,
      servingSize: serving,
      servingLabel: servingLabel.trim() || undefined,
    };

    onSave(foodData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-lg rounded-t-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">{initialFood ? 'ערוך מאכל' : 'הוסף מאכל חדש'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl w-8 h-8">
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">שם המאכל *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="לדוגמה: אורז לבן"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {/* Calories */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">קלוריות ל-100 גרם *</label>
            <input
              type="number"
              value={caloriesPer100g}
              onChange={(e) => setCaloriesPer100g(e.target.value)}
              placeholder="0"
              step="0.1"
              min="0"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {/* Macros Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">חלבון (גרם) *</label>
              <input
                type="number"
                value={proteinPer100g}
                onChange={(e) => setProteinPer100g(e.target.value)}
                placeholder="0"
                step="0.1"
                min="0"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">שומן (גרם) *</label>
              <input
                type="number"
                value={fatPer100g}
                onChange={(e) => setFatPer100g(e.target.value)}
                placeholder="0"
                step="0.1"
                min="0"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">פחמימות (גרם) *</label>
              <input
                type="number"
                value={carbsPer100g}
                onChange={(e) => setCarbsPer100g(e.target.value)}
                placeholder="0"
                step="0.1"
                min="0"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
          </div>

          {/* Serving Size (Optional) */}
          <div className="pt-4 border-t">
            <p className="text-sm text-gray-600 mb-3">מידע על מנה (אופציונלי)</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">גודל מנה (גרם)</label>
                <input
                  type="number"
                  value={servingSize}
                  onChange={(e) => setServingSize(e.target.value)}
                  placeholder="לדוגמה: 30"
                  step="0.1"
                  min="0"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">תיאור מנה</label>
                <input
                  type="text"
                  value={servingLabel}
                  onChange={(e) => setServingLabel(e.target.value)}
                  placeholder="לדוגמה: פרוסה"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-4 border-t">
          <button
            type="submit"
            onClick={handleSubmit}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {initialFood ? 'שמור שינויים' : 'הוסף מאכל'}
          </button>
        </div>
      </div>
    </div>
  );
}
