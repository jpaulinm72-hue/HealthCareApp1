import React from 'react';

const prescriptions = [
  { id: '1', name: 'Aspirin', dosage: '100mg', date: '2024-01-12' },
  { id: '2', name: 'Metformin', dosage: '500mg', date: '2024-02-15' },
];

const PrescriptionsScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5 space-y-3">
      {prescriptions.map((item) => (
        <div
          key={item.id}
          className="rounded-[10px] bg-white p-4 shadow-sm"
        >
          <h3 className="text-base font-semibold text-gray-900">{item.name}</h3>
          <p className="text-sm text-gray-700 mt-1">Dosage: {item.dosage}</p>
          <p className="text-sm text-gray-600">Date: {item.date}</p>
        </div>
      ))}
    </div>
  );
};

export default PrescriptionsScreen;
