import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  ChevronRight,
  FileText,
  Hospital,
  MapPin,
  MessageSquare,
  Pill,
  Search,
  Shield,
  Stethoscope,
} from 'lucide-react';
import { AppointmentPrefill, ScreenName } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { useCareData } from '../context/CareDataContext';
import ResilientImage from '../components/ResilientImage';
import heroCareImg from '../assets/images/hero_care_portal_1795973035090.jpg';
import wellnessNutritionImg from '../assets/images/wellness_nutrition_1795973036180.jpg';

interface HomeScreenProps {
  onNavigate: (screen: ScreenName) => void;
  onBookWithPrefill?: (prefill: AppointmentPrefill) => void;
}

const HEALTH_TIPS = [
  {
    id: 'tip-hydration',
    category: 'Hydration',
    readTime: '2 min read',
    title: 'Drink 8 glasses of water daily',
    summary: 'Consistent hydration supports blood pressure regulation, energy, and kidney health.',
  },
  {
    id: 'tip-movement',
    category: 'Movement',
    readTime: '3 min read',
    title: 'Exercise for 30 minutes each day',
    summary: 'Brisk walking or moderate cycling lowers resting heart rate and improves sleep.',
  },
  {
    id: 'tip-sleep',
    category: 'Sleep',
    readTime: '2 min read',
    title: 'Get 7–8 hours of sleep each night',
    summary: 'Regular bedtimes stabilize cortisol rhythms and cognitive recovery.',
  },
  {
    id: 'tip-nutrition',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'Eat a balanced diet with fruits and vegetables',
    summary: 'Whole grains, leafy greens, and berries provide sustained glucose balance.',
  },
];

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, onBookWithPrefill }) => {
  const { user } = useFirebase();
  const { appointments, savedHospitals, prescriptions, profile } = useCareData();
  const [searchQuery, setSearchQuery] = useState('');

  const fullName = profile?.name || user?.displayName || '';
  const firstName = fullName.trim().split(' ')[0] || 'there';

  const quickActions: Array<{
    title: string;
    subtitle: string;
    screen: ScreenName;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      title: 'Nearby Hospitals',
      subtitle:
        savedHospitals.length > 0
          ? `${savedHospitals.length} saved · Live Google Map`
          : 'Locate clinics & ERs near you',
      screen: 'NearbyHospitalsScreen',
      icon: MapPin,
    },
    {
      title: 'Kimia Health Consult',
      subtitle: 'AI clinical & symptom guidance',
      screen: 'ChatScreen',
      icon: MessageSquare,
    },
    {
      title: 'Appointments',
      subtitle:
        appointments.length > 0
          ? `${appointments.length} scheduled visits`
          : 'Schedule & manage visits',
      screen: 'AppointmentsScreen',
      icon: Calendar,
    },
    {
      title: 'Prescriptions',
      subtitle: `${prescriptions.length} active medications`,
      screen: 'PrescriptionsScreen',
      icon: Pill,
    },
  ];

  const filteredTips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return HEALTH_TIPS;
    return HEALTH_TIPS.filter(
      (tip) =>
        tip.title.toLowerCase().includes(q) ||
        tip.category.toLowerCase().includes(q) ||
        tip.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const nextAppointment = useMemo(() => {
    if (appointments.length === 0) return null;
    return [...appointments].sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [appointments]);

  return (
    <div className="space-y-6">
      {/* Hero Care Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
          <div>
            <p className="text-xs font-medium text-[#2260FF] mb-2">Personal Care Workspace</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Hello, {firstName}. Let’s prioritize your health today.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
              Find verified hospitals nearby, consult Kimia Health with your synced health records, or
              book appointments directly at real medical centers.
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tips, nutrition, sleep..."
                aria-label="Search health guidance"
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F6F8FB] pl-10 pr-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-[#2260FF] focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => onNavigate('NearbyHospitalsScreen')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2260FF] hover:text-[#2260FF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-[#2260FF]" />
              <span>Find Hospital</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ChatScreen')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Consult Kimia Health</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 min-h-[210px]">
          <ResilientImage
            src={heroCareImg}
            alt="Modern outpatient clinic lounge"
            className="h-full w-full object-cover lg:absolute lg:inset-0"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
            <p className="text-xs font-medium text-blue-200">
              {nextAppointment
                ? `Next Visit · ${nextAppointment.date} at ${nextAppointment.time}`
                : 'Preventive Care · Intake & History'}
            </p>
            <p className="mt-1 font-display text-lg font-semibold leading-snug">
              {nextAppointment
                ? `${nextAppointment.title}${
                    nextAppointment.hospitalName ? ` — ${nextAppointment.hospitalName}` : ''
                  }`
                : 'Keep your health profile up to date for personalized guidance.'}
            </p>
            <div className="mt-3 flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  onNavigate(nextAppointment ? 'AppointmentsScreen' : 'UserDataScreen')
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <span>{nextAppointment ? 'Manage Visit' : 'Update Health Intake'}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('InsuranceScreen')}
                className="text-xs font-medium text-slate-200 hover:text-white hover:underline whitespace-nowrap cursor-pointer"
              >
                View Insurance ID
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Quick Access Strip */}
      <section
        aria-label="Quick care actions"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.screen}
              type="button"
              onClick={() => onNavigate(action.screen)}
              className="group flex min-h-[76px] items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 text-left transition-colors duration-150 hover:border-[#2260FF]/40 hover:bg-[#FAFBFD] cursor-pointer"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF] transition-colors group-hover:bg-[#2260FF] group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-semibold text-slate-900">
                  {action.title}
                </span>
                <span className="block truncate text-xs text-slate-500 mt-0.5">
                  {action.subtitle}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2260FF]" />
            </button>
          );
        })}
      </section>

      {/* Main Workspace 2-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Health Guidance */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 sm:px-6">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Daily Health Guidance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Evidence-based habits for hydration, sleep, and nutrition
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('HealthTipsScreen')}
              className="min-h-[40px] px-2 text-xs font-semibold text-[#2260FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all tips
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-slate-200/80">
            <div className="sm:col-span-5 relative min-h-[160px] bg-slate-100">
              <ResilientImage
                src={wellnessNutritionImg}
                alt="Fresh citrus water and berries bowl"
                className="h-full w-full object-cover sm:absolute sm:inset-0"
              />
            </div>
            <div className="sm:col-span-7 flex flex-col justify-between p-5">
              <div>
                <p className="text-xs text-slate-500">
                  Featured Guide <span aria-hidden="true">·</span> Nutrition &amp; Hydration
                </p>
                <h4 className="mt-1 font-display text-base font-semibold text-slate-900">
                  Morning hydration and fiber-rich meals
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Start with a full glass of water and whole berries or oats to steady energy
                  across the morning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('HealthTipsScreen')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2260FF] hover:underline self-start cursor-pointer"
              >
                <span>Read wellness guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-200/80">
            {filteredTips.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-slate-500">No tips match &ldquo;{searchQuery}&rdquo;.</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-xs font-semibold text-[#2260FF] hover:underline cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              filteredTips.map((tip) => (
                <button
                  key={tip.id}
                  type="button"
                  onClick={() => onNavigate('HealthTipsScreen')}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      <span>{tip.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{tip.readTime}</span>
                    </p>
                    <p className="mt-0.5 font-medium text-sm text-slate-900">{tip.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{tip.summary}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Saved Hospitals, Care Team & Shortcuts */}
        <div className="lg:col-span-5 space-y-5">
          {savedHospitals.length > 0 && (
            <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Saved Hospitals
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Synced from Google Maps</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('NearbyHospitalsScreen')}
                  className="min-h-[40px] px-2 text-xs font-semibold text-[#2260FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open map
                </button>
              </div>
              <div className="divide-y divide-slate-200/80">
                {savedHospitals.slice(0, 3).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                        <Hospital className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{h.name}</p>
                        <p className="truncate text-xs text-slate-500">{h.address}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onBookWithPrefill
                          ? onBookWithPrefill({
                              title: `Visit at ${h.name}`,
                              hospitalName: h.name,
                              hospitalAddress: h.address,
                              hospitalPlaceId: h.placeId,
                            })
                          : onNavigate('AppointmentsScreen')
                      }
                      className="min-h-[38px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2260FF] hover:text-[#2260FF] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Upcoming Visits
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {appointments.length > 0
                    ? `${appointments.length} scheduled appointment${appointments.length > 1 ? 's' : ''}`
                    : 'Real appointments you schedule'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('FindDoctorScreen')}
                className="min-h-[40px] px-2 text-xs font-semibold text-[#2260FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Find a doctor
              </button>
            </div>

            {appointments.length === 0 ? (
              <div className="p-5 space-y-3">
                <p className="text-sm text-slate-600">
                  No appointments scheduled yet. Search real nearby doctors or hospitals on Google
                  Maps to book your next visit.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('FindDoctorScreen')}
                    className="min-h-[40px] rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
                  >
                    Search Real Doctors
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('AppointmentsScreen')}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors cursor-pointer"
                  >
                    Add Appointment
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80">
                {[...appointments]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .slice(0, 3)
                  .map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                          <Calendar className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {apt.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {apt.date} · {apt.time}
                            {apt.hospitalName ? ` · ${apt.hospitalName}` : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('AppointmentsScreen')}
                        className="min-h-[38px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2260FF] hover:text-[#2260FF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Records &amp; Coverage Shortcuts
            </h3>
            <div className="mt-3 divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => onNavigate('LabResultsScreen')}
                className="flex w-full min-h-[48px] items-center justify-between py-2.5 text-left text-sm text-slate-700 hover:text-[#2260FF] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">Lab Results &amp; Panels</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('HealthHistoryScreen')}
                className="flex w-full min-h-[48px] items-center justify-between py-2.5 text-left text-sm text-slate-700 hover:text-[#2260FF] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">Health History &amp; Conditions</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('InsuranceScreen')}
                className="flex w-full min-h-[48px] items-center justify-between py-2.5 text-left text-sm text-slate-700 hover:text-[#2260FF] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Shield className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">Insurance Policy Card</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('FindDoctorScreen')}
                className="flex w-full min-h-[48px] items-center justify-between py-2.5 text-left text-sm text-slate-700 hover:text-[#2260FF] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Stethoscope className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">Specialist Directory</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeScreen;
