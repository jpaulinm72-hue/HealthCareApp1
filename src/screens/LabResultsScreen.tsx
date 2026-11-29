import React from 'react';

const labResults = [
  { id: '1', test: 'Blood Test', result: 'Normal', date: '2024-01-12' },
  { id: '2', test: 'X-ray', result: 'No Issues', date: '2024-02-15' },
];

const LabResultsScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5 space-y-3">
      {labResults.map((item) => (
        <div
          key={item.id}
          className="rounded-[10px] bg-white p-4 shadow-sm"
        >
          <h3 className="text-base font-semibold text-gray-900">{item.test}</h3>
          <p className="text-sm text-gray-700 mt-1">Result: {item.result}</p>
          <p className="text-sm text-gray-600">Date: {item.date}</p>
        </div>
      ))}
    </div>
  );
};

export default LabResultsScreen;
