import React, { useMemo, useState } from 'react';
import { Calendar, Hospital, MapPin, Search } from 'lucide-react';
import { AppointmentPrefill, ScreenName } from '../types';
import { useCareData } from '../context/CareDataContext';
import ResilientImage from '../components/ResilientImage';
import doctorCardiologistImg from '../assets/images/doctor_cardiologist_1795973034878.jpg';
import doctorPediatricianImg from '../assets/images/doctor_pediatrician_1795973034974.jpg';
import doctorGeneralImg from '../assets/images/doctor_general_1795973035917.jpg';

interface FindDoctorScreenProps {
  onNavigate?: (screen: ScreenName) => void;
  onBookWithPrefill?: (prefill: AppointmentPrefill) => void;
}

const DOCTORS = [
  {
    id: '1',
    name: 'Dr. John Smith',
    credentials: 'MD, FACC',
    specialty: 'Cardiology',
    experience: '14 yrs experience',
    location: 'Heart & Vascular Pavilion · Suite 302',
    nextSlot: 'Today, 03:30 PM',
    avatar: doctorCardiologistImg,
  },
  {
    id: '2',
    name: 'Dr. Sarah Jenkins',
    credentials: 'MD, FAAP',
    specialty: 'Pediatrics',
    experience: '11 yrs experience',
    location: 'Children’s Care Wing · Suite 110',
    nextSlot: 'Tomorrow, 10:00 AM',
    avatar: doctorPediatricianImg,
  },
  {
    id: '3',
    name: 'Dr. Sunita Rao',
    credentials: 'MBBS, CCFP',
    specialty: 'Family Medicine',
    experience: '9 yrs experience',
    location: 'Primary Care Clinic · Suite 204',
    nextSlot: 'Thu, 02:30 PM',
    avatar: doctorGeneralImg,
  },
];

const SPECIALTIES = ['All', 'Cardiology', 'Pediatrics', 'Family Medicine'];

const FindDoctorScreen: React.FC<FindDoctorScreenProps> = ({
  onNavigate,
  onBookWithPrefill,
}) => {
  const { savedHospitals } = useCareData();
  const [specialty, setSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCTORS.filter((d) => {
      const matchesSpecialty = specialty === 'All' || d.specialty === specialty;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q);
      return matchesSpecialty && matchesQuery;
    });
  }, [specialty, searchQuery]);

  const primarySavedHospital = savedHospitals[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Find a Doctor
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Browse clinicians by specialty or locate a real nearby hospital for in-person care.
          </p>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('NearbyHospitalsScreen')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <Hospital className="h-4 w-4 text-[#2260FF]" />
            <span>Search Real Nearby Hospitals</span>
          </button>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1">
          {SPECIALTIES.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSpecialty(spec)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                specialty === spec
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clinician or clinic..."
            aria-label="Search doctors"
            className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF]"
          />
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">No clinicians match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSpecialty('All');
              setSearchQuery('');
            }}
            className="mt-2 text-xs font-semibold text-[#2260FF] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDoctors.map((docItem) => (
            <article
              key={docItem.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <ResilientImage
                    src={docItem.avatar}
                    alt={docItem.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#2260FF]">{docItem.specialty}</p>
                    <h3 className="truncate font-display text-base font-bold text-slate-900">
                      {docItem.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {docItem.credentials} <span aria-hidden="true">·</span> {docItem.experience}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {primarySavedHospital ? primarySavedHospital.name : docItem.location}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>Next available: {docItem.nextSlot}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onBookWithPrefill) {
                    onBookWithPrefill({
                      title: `${docItem.specialty} Consultation`,
                      doctorName: docItem.name,
                      hospitalName: primarySavedHospital?.name || docItem.location,
                      hospitalAddress: primarySavedHospital?.address || '',
                      hospitalPlaceId: primarySavedHospital?.placeId || '',
                    });
                  } else if (onNavigate) {
                    onNavigate('AppointmentsScreen');
                  }
                }}
                className="mt-5 flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[#2260FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] cursor-pointer"
              >
                Book Appointment
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default FindDoctorScreen;
