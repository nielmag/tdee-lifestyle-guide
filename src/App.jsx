import { useState } from 'react';
import TDEECalculator from './components/TDEECalculator';
import MealIdeas from './components/MealIdeas';
import ExerciseSuggestions from './components/ExerciseSuggestions';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('tdee');
  const [tdeeResults, setTdeeResults] = useState(null);
  const [userWeight, setUserWeight] = useState('');
  const [userWeightUnit, setUserWeightUnit] = useState('lbs');
  const [userAge, setUserAge] = useState('');
  
  // TDEE Calculator form state - persisted across tab switches
  const [tdeeFormData, setTdeeFormData] = useState({
    age: '',
    weight: '',
    heightFeet: '',
    heightInches: '',
    weightUnit: 'lbs',
    sex: 'male',
    activityLevel: 'moderate'
  });

  const handleTdeeCalculated = (results, weight, weightUnit, age) => {
    setTdeeResults(results);
    setUserWeight(weight);
    setUserWeightUnit(weightUnit);
    setUserAge(age);
    // Optionally switch to meal ideas tab
    // setActiveTab('meals');
  };

  return (
    <div className="min-h-screen bg-[#4169E1]">
      <div className="bg-[#4169E1] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <h1 className="text-5xl font-bold text-white text-center">
            IN-VISION STRENGTH SYSTEMS
          </h1>
        </div>
      </div>
      <header className="bg-[#4169E1] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <h1 className="text-4xl font-bold text-white text-center">
            Total Daily Energy Expenditure (TDEE) & Lifestyle Guide
          </h1>
          <p className="text-blue-100 mt-2 text-center">
            Calculate your caloric needs and explore example-based nutrition and exercise guidance
          </p>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 justify-center">
            <button
              onClick={() => setActiveTab('tdee')}
              className={`px-6 py-3 font-medium text-sm ${
                activeTab === 'tdee'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              TDEE Calculator
            </button>
            <button
              onClick={() => setActiveTab('meals')}
              className={`px-6 py-3 font-medium text-sm ${
                activeTab === 'meals'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Meal Ideas
            </button>
            <button
              onClick={() => setActiveTab('exercise')}
              className={`px-6 py-3 font-medium text-sm ${
                activeTab === 'exercise'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Exercise Suggestions
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'tdee' && (
          <div>
            <TDEECalculator 
              formData={tdeeFormData}
              setFormData={setTdeeFormData}
              onCalculate={handleTdeeCalculated}
              results={tdeeResults}
            />
          </div>
        )}

        {activeTab === 'meals' && (
          <div>
            <MealIdeas 
              tdeeResults={tdeeResults}
            />
            {!tdeeResults && (
              <div className="max-w-2xl mx-auto p-6 bg-yellow-50 border border-yellow-200 rounded-lg mt-4">
                <p className="text-yellow-800">
                  <strong>Tip:</strong> Calculate your TDEE first to see personalized meal ideas based on your caloric needs.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'exercise' && (
          <div>
            <ExerciseSuggestions 
              userWeight={userWeight}
              userWeightUnit={userWeightUnit}
              userAge={userAge}
            />
            {!userWeight && (
              <div className="max-w-2xl mx-auto p-6 bg-yellow-50 border border-yellow-200 rounded-lg mt-4">
                <p className="text-yellow-800">
                  <strong>Tip:</strong> Enter your weight in the TDEE Calculator first for accurate calorie burn estimates.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Formula Sources:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>TDEE: Mifflin-St Jeor Equation (Mifflin et al., 1990)</li>
              <li>Calorie Burn: MET values from Compendium of Physical Activities (Ainsworth et al., 2011)</li>
            </ul>
            <p className="mt-4 text-xs text-gray-500">
              This application provides example-based guidance only. Always consult healthcare professionals before making significant dietary or exercise changes.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
