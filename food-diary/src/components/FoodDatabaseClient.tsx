'use client';

import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import { FoodItem } from '@/types';
import { getFoodDatabase, addFood, updateFood, deleteFood, importSeedData, resetSeedImport, saveFoodDatabase } from '@/lib/storage';
import FoodFormModal from './FoodFormModal';
import { seedFoods } from '@/lib/seedData';

export default function FoodDatabaseClient() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    importSeedData();
    loadFoods();
  }, []);

  const loadFoods = () => {
    setFoods(getFoodDatabase());
  };

  const handleAddNew = () => {
    setEditingFood(null);
    setIsModalOpen(true);
  };

  const handleEdit = (food: FoodItem) => {
    setEditingFood(food);
    setIsModalOpen(true);
  };

  const handleDelete = (food: FoodItem) => {
    if (confirm(`האם אתה בטוח שברצונך למחוק את "${food.name}"?`)) {
      deleteFood(food.id);
      loadFoods();
    }
  };

  const handleSaveFood = (foodData: Omit<FoodItem, 'id'>) => {
    if (editingFood) {
      updateFood({ ...foodData, id: editingFood.id });
    } else {
      addFood({ ...foodData, id: nanoid() });
    }
    loadFoods();
    setIsModalOpen(false);
  };

  const handleImportSeedData = () => {
    if (confirm('האם להוסיף את 23 המאכלים מהרשימה המוכנה? (זה לא ימחק מאכלים קיימים)')) {
      const foodsWithIds: FoodItem[] = seedFoods.map(food => ({
        ...food,
        id: nanoid(),
      }));
      const existing = getFoodDatabase();
      saveFoodDatabase([...existing, ...foodsWithIds]);
      resetSeedImport();
      loadFoods();
      alert(`נוספו ${foodsWithIds.length} מאכלים בהצלחה!`);
    }
  };

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!mounted) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">מאגר מזון</h1>
          <div className="flex gap-2">
            <button
              onClick={handleImportSeedData}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm"
            >
              📥 ייבא נתונים
            </button>
            <button
              onClick={handleAddNew}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              הוסף מאכל
            </button>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="חפש מאכל..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        {/* Food List */}
        {filteredFoods.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            {foods.length === 0 ? 'אין מאכלים במאגר. התחל להוסיף!' : 'לא נמצאו תוצאות'}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFoods.map((food) => (
              <div
                key={food.id}
                className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-800">{food.name}</h3>
                    <div className="text-sm text-gray-600 mt-1">
                      {food.caloriesPer100g} קלוריות ל-100 גרם
                    </div>
                    <div className="flex gap-3 text-sm text-gray-500 mt-2">
                      <span>חלבון: {food.proteinPer100g}g</span>
                      <span>שומן: {food.fatPer100g}g</span>
                      <span>פחמימות: {food.carbsPer100g}g</span>
                    </div>
                    {food.servingSize && (
                      <div className="text-xs text-gray-400 mt-1">
                        מנה: {food.servingSize}g {food.servingLabel && `(${food.servingLabel})`}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mr-4">
                    <button
                      onClick={() => handleEdit(food)}
                      className="text-blue-600 hover:text-blue-700 px-3 py-1 rounded hover:bg-blue-50"
                    >
                      ערוך
                    </button>
                    <button
                      onClick={() => handleDelete(food)}
                      className="text-red-600 hover:text-red-700 px-3 py-1 rounded hover:bg-red-50"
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

      <FoodFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveFood}
        initialFood={editingFood}
      />
    </>
  );
}
