import React from 'react';
import { ArrowLeft, MessageSquare, Phone } from 'lucide-react';

interface EmergencyScreenProps {
  onGoBack: () => void;
}

const EmergencyScreen: React.FC<EmergencyScreenProps> = ({ onGoBack }) => {
  return (
    <div className="relative flex flex-1 flex-col justify-center bg-[#F8F9FA] p-5 min-h-screen">
      <button
        type="button"
        onClick={onGoBack}
        aria-label="Go back"
        className="absolute top-5 left-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-800 shadow hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-6 w-6" />
      </button>

      <h2 className="text-center text-3xl font-bold text-[#FF4D4D] mb-3">
        Emergency Assistance
      </h2>
      <p className="text-center text-base text-[#555] mb-8 max-w-sm mx-auto">
        In case of an emergency, you can call the emergency services or send a message to your
        emergency contact.
      </p>

      <div className="flex flex-col items-center gap-5">
        <a
          href="tel:112"
          className="flex w-4/5 items-center justify-center gap-2.5 rounded-[30px] bg-[#FF4D4D] py-3.5 text-lg font-bold text-white shadow hover:bg-[#e63e3e] transition-colors"
        >
          <Phone className="h-5 w-5" />
          Call Emergency
        </a>

        <a
          href="sms:112?body=I%20need%20urgent%20help.%20Please%20respond!"
          className="flex w-4/5 items-center justify-center gap-2.5 rounded-[30px] bg-[#2260FF] py-3.5 text-lg font-bold text-white shadow hover:bg-[#1a4fd6] transition-colors"
        >
          <MessageSquare className="h-5 w-5" />
          Send Message
        </a>
      </div>
    </div>
  );
};

export default EmergencyScreen;
