import React from 'react';

const insuranceDetails = {
  provider: 'HealthSecure',
  policyNumber: 'HS123456789',
  validUntil: '2025-12-31',
};

const InsuranceScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5">
      <div className="rounded-[10px] bg-white p-5 shadow-sm space-y-1.5">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Insurance Details</h2>
        <p className="text-sm text-gray-700">Provider: {insuranceDetails.provider}</p>
        <p className="text-sm text-gray-700">Policy Number: {insuranceDetails.policyNumber}</p>
        <p className="text-sm text-gray-700">Valid Until: {insuranceDetails.validUntil}</p>
      </div>
    </div>
  );
};

export default InsuranceScreen;
