import React, { useState, useEffect } from 'react';
import exercisesData from '../data/exercises.json';
import { calculateCalorieBurn, lbsToKg } from '../utils/calculations';
import DisclaimerBanner from './DisclaimerBanner';

export default function ExerciseSuggestions({ userWeight, userWeightUnit, userAge }) {
  const [age, setAge] = useState('');
  const [fitnessLevel, setFitnessLevel] = useState('beginner');
  const [duration, setDuration] = useState(30);
  const [selectedExercises, setSelectedExercises] = useState([]);

  // Auto-populate age from TDEE Calculator
  useEffect(() => {
    if (userAge) {
      setAge(userAge);
    }
  }, [userAge]);

  const getExercisesForLevel = () => {
    // Define level hierarchy
    const levelHierarchy = {
      'beginner': 1,
      'intermediate': 2,
      'advanced': 3
    };
    
    const currentLevel = levelHierarchy[fitnessLevel] || 1;
    
    // Show exercises from all levels up to and including the selected level
    const filteredExercises = exercisesData.filter(ex => {
      const exerciseLevel = levelHierarchy[ex.difficulty] || 1;
      return exerciseLevel <= currentLevel;
    });
    
    // Sort exercises consistently: first by difficulty level, then by name
    // This ensures exercises appear in the same positions across different fitness level selections
    return filteredExercises.sort((a, b) => {
      const levelA = levelHierarchy[a.difficulty] || 1;
      const levelB = levelHierarchy[b.difficulty] || 1;
      
      // First sort by difficulty level
      if (levelA !== levelB) {
        return levelA - levelB;
      }
      
      // Then sort by name alphabetically
      return a.name.localeCompare(b.name);
    });
  };

  const handleExerciseSelect = (exercise) => {
    if (!userWeight || !age) {
      alert('Please enter your weight and age first');
      return;
    }

    const weightKg = userWeightUnit === 'lbs' ? lbsToKg(parseFloat(userWeight)) : parseFloat(userWeight);
    const caloriesBurned = calculateCalorieBurn(weightKg, exercise.met, duration);

    const exerciseWithCalories = {
      ...exercise,
      duration,
      caloriesBurned
    };

    setSelectedExercises([...selectedExercises, exerciseWithCalories]);
  };

  const availableExercises = getExercisesForLevel();

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Cardiovascular Exercise Suggestions</h2>
      
      <DisclaimerBanner />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age
          </label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your age"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fitness Level
          </label>
          <select
            value={fitnessLevel}
            onChange={(e) => setFitnessLevel(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Exercise Duration (minutes)
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="10"
            max="120"
            step="5"
          />
        </div>
      </div>

      {userWeight && (
        <div className="mb-6 p-4 bg-blue-50 rounded-md">
          <p className="text-sm text-gray-700">
            <strong>Your Weight:</strong> {userWeight} {userWeightUnit}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            Calorie burn estimates are based on your weight and the selected exercise duration.
          </p>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          Recommended Exercises (up to {fitnessLevel.charAt(0).toUpperCase() + fitnessLevel.slice(1)} Level)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {availableExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 cursor-pointer transition-colors"
              onClick={() => handleExerciseSelect(exercise)}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-gray-800">{exercise.name}</h4>
                {userWeight && age && (
                  <div className="text-right bg-green-50 px-3 py-2 rounded">
                    <p className="text-xs text-gray-600 mb-1">Est Cal Burn</p>
                    <p className="text-sm font-bold text-green-600">
                      ~{calculateCalorieBurn(
                        userWeightUnit === 'lbs' ? lbsToKg(parseFloat(userWeight)) : parseFloat(userWeight),
                        exercise.met,
                        duration
                      )} cal
                    </p>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2">{exercise.description}</p>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded inline-block">
                MET: {exercise.met}
              </span>
            </div>
          ))}
        </div>
      </div>

      {selectedExercises.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Your Exercise Plan</h3>
          <div className="space-y-3">
            {selectedExercises.map((exercise, idx) => (
              <div key={idx} className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-800">{exercise.name}</h4>
                    <p className="text-sm text-gray-600">{exercise.duration} minutes</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">
                      {exercise.caloriesBurned} cal
                    </p>
                    <p className="text-xs text-gray-500">estimated burn</p>
                  </div>
                </div>
              </div>
            ))}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">Total Estimated Burn:</span>
                <span className="text-xl font-bold text-blue-600">
                  {selectedExercises.reduce((sum, ex) => sum + ex.caloriesBurned, 0)} calories
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="mt-6 text-xs text-gray-500">
        MET values sourced from the Compendium of Physical Activities. Calorie burn estimates are approximate and may vary based on individual factors.
      </p>
    </div>
  );
}
