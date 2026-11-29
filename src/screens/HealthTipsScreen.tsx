import React from 'react';

const HealthTipsScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5 space-y-4">
      <h2 className="text-2xl font-bold text-[#2260FF] mb-2">Health Tips</h2>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Stay Hydrated</h3>
        <p className="text-sm text-gray-700">
          Drink plenty of water throughout the day to stay hydrated and healthy.
        </p>
      </div>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Exercise Regularly</h3>
        <p className="text-sm text-gray-700">
          Engage in at least 30 minutes of physical activity every day to maintain good health.
        </p>
      </div>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Eat a Balanced Diet</h3>
        <p className="text-sm text-gray-700">
          Include a variety of fruits, vegetables, and whole grains in your daily meals.
        </p>
      </div>
    </div>
  );
};

export default HealthTipsScreen;
