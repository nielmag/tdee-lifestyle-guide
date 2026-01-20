import React from 'react';

const ALLERGENS = [
  { id: 'nuts', label: 'Nuts' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'soy', label: 'Soy' },
  { id: 'fish', label: 'Fish' }
];

export default function AllergySelector({ selectedAllergies, onAllergyChange }) {
  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Select Allergies/Dietary Restrictions
      </label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ALLERGENS.map((allergen) => (
          <label
            key={allergen.id}
            className="flex items-center space-x-2 cursor-pointer p-2 rounded-md hover:bg-gray-50"
          >
            <input
              type="checkbox"
              checked={selectedAllergies.includes(allergen.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  onAllergyChange([...selectedAllergies, allergen.id]);
                } else {
                  onAllergyChange(selectedAllergies.filter(a => a !== allergen.id));
                }
              }}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">{allergen.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
