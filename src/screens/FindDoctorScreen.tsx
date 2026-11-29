import React from 'react';
import { User } from 'lucide-react';

const doctors = [
  { id: '1', name: 'Dr. John Smith', specialty: 'Cardiologist' },
  { id: '2', name: 'Dr. Emily Brown', specialty: 'Pediatrician' },
];

const FindDoctorScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F5F5F5] p-5 space-y-3">
      {doctors.map((item) => (
        <div
          key={item.id}
          className="flex items-center rounded-[10px] bg-white p-4 shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0FE] text-[#2260FF]">
            <User className="h-6 w-6" />
          </div>
          <div className="ml-3">
            <h3 className="text-base font-semibold text-gray-900">{item.name}</h3>
            <p className="text-sm text-gray-600">{item.specialty}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FindDoctorScreen;
