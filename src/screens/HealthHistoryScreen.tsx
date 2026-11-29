import React from 'react';

const HealthHistoryScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5 space-y-4">
      <h2 className="text-2xl font-bold text-[#2260FF] mb-2">Health History</h2>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Medical Conditions</h3>
        <p className="text-sm text-gray-700">
          List of diagnosed medical conditions, e.g., Diabetes, Hypertension, etc.
        </p>
      </div>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Previous Surgeries</h3>
        <p className="text-sm text-gray-700">
          Details about any previous surgeries you may have had.
        </p>
      </div>

      <div className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#2260FF] mb-1">Family History</h3>
        <p className="text-sm text-gray-700">
          Any relevant family medical history, such as genetic diseases.
        </p>
      </div>
    </div>
  );
};

export default HealthHistoryScreen;
