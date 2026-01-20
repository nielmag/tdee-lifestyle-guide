import React from 'react';
import { calculateTDEE, calculateDeficit, lbsToKg, inchesToCm } from '../utils/calculations';
import DisclaimerBanner from './DisclaimerBanner';

export default function TDEECalculator({ formData, setFormData, onCalculate, results }) {
  const { age, weight, heightFeet, heightInches, weightUnit, sex, activityLevel } = formData;

  const handleCalculate = (e) => {
    e.preventDefault();
    
    if (!age || !weight || !heightFeet || heightInches === '') {
      alert('Please fill in all fields');
      return;
    }

    // Convert to metric for calculations
    const weightKg = weightUnit === 'lbs' ? lbsToKg(parseFloat(weight)) : parseFloat(weight);
    // Convert feet and inches to total inches, then to cm
    const totalInches = parseFloat(heightFeet) * 12 + parseFloat(heightInches || 0);
    const heightCm = inchesToCm(totalInches);

    const tdee = calculateTDEE(
      parseFloat(age),
      weightKg,
      heightCm,
      sex,
      activityLevel
    );

    const deficit = calculateDeficit(tdee);

    const resultsData = {
      tdee,
      deficit,
      macros: {
        carbs: Math.round((tdee * 0.40) / 4),
        protein: Math.round((tdee * 0.30) / 4),
        fat: Math.round((tdee * 0.30) / 9)
      }
    };
    
    // Pass results to parent component
    if (onCalculate) {
      onCalculate(resultsData, weight, weightUnit, age);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-[#E8E8E8] rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">TDEE Calculator</h2>
      
      <DisclaimerBanner />

      <form onSubmit={handleCalculate} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age
            </label>
            <input
              type="number"
              value={age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Biological Sex
            </label>
            <select
              value={sex}
              onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weight
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                value={weightUnit}
                onChange={(e) => setFormData({ ...formData, weightUnit: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="lbs">lbs</option>
                <option value="kg">kg</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Height
            </label>
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="8"
                  value={heightFeet}
                  onChange={(e) => setFormData({ ...formData, heightFeet: e.target.value })}
                  placeholder="Feet"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <span className="text-xs text-gray-500 mt-1 block">Feet</span>
              </div>
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="11"
                  step="1"
                  value={heightInches}
                  onChange={(e) => setFormData({ ...formData, heightInches: e.target.value })}
                  placeholder="Inches"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <span className="text-xs text-gray-500 mt-1 block">Inches</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Level
            </label>
            <select
              value={activityLevel}
              onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="sedentary">Sedentary (little to no exercise)</option>
              <option value="light">Light (exercise 1-3 days/week)</option>
              <option value="moderate">Moderate (exercise 3-5 days/week)</option>
              <option value="active">Active (exercise 6-7 days/week)</option>
              <option value="veryActive">Very Active (very hard exercise, physical job)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
        >
          Calculate TDEE
        </button>
      </form>

      {results && (
        <div className="mt-8 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Your Results</h3>
          
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-md">
              <p className="text-sm text-gray-600">Maintenance Calories (TDEE)</p>
              <p className="text-3xl font-bold text-blue-600">{results.tdee} cal/day</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-md">
                <p className="text-sm text-gray-600">Moderate Deficit (0.5 lb/week)</p>
                <p className="text-2xl font-bold text-green-600">{results.deficit.moderate} cal/day</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-md">
                <p className="text-sm text-gray-600">Aggressive Deficit (1 lb/week)</p>
                <p className="text-2xl font-bold text-orange-600">{results.deficit.aggressive} cal/day</p>
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-md">
              <p className="text-sm font-medium text-gray-700 mb-2">Suggested Macro Split (40C/30P/30F)</p>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-600">Carbs</p>
                  <p className="text-xl font-bold text-purple-600">{results.macros.carbs}g</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Protein</p>
                  <p className="text-xl font-bold text-purple-600">{results.macros.protein}g</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Fat</p>
                  <p className="text-xl font-bold text-purple-600">{results.macros.fat}g</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            <p>Formula: Mifflin-St Jeor Equation (more accurate for modern populations)</p>
          </div>
        </div>
      )}
    </div>
  );
}
