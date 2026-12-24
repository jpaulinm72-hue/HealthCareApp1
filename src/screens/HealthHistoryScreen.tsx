import React from 'react';
import { ArrowRight, FileText, Hospital } from 'lucide-react';
import { ScreenName } from '../types';
import { useCareData } from '../context/CareDataContext';

interface HealthHistoryScreenProps {
  onNavigate?: (screen: ScreenName) => void;
}

const HealthHistoryScreen: React.FC<HealthHistoryScreenProps> = ({ onNavigate }) => {
  const { intakeSummary, prescriptions, labResults, savedHospitals } = useCareData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Health History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Synced summary of conditions, allergies, medications, diagnostics, and care centers
          </p>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('UserDataScreen')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <span>Update Intake Form</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-[#2260FF] mb-1.5">
            <FileText className="h-4 w-4" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Medical Conditions &amp; Allergies
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {intakeSummary?.allergies
              ? `Recorded allergies: ${intakeSummary.allergies}.`
              : 'No allergies recorded yet. Update your intake form to share allergy sensitivities with Kimia Health Consult.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Current Medications &amp; Active Prescriptions
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {intakeSummary?.medications
              ? `Intake notes: ${intakeSummary.medications}. `
              : ''}
            {prescriptions.length > 0
              ? `Active portal Rx: ${prescriptions.map((p) => `${p.name} (${p.dosage})`).join(', ')}.`
              : 'No active prescriptions recorded.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Recent Diagnostic Screening
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {labResults.length > 0
              ? labResults
                  .slice(0, 3)
                  .map((l) => `${l.test} (${l.result} · ${l.date})`)
                  .join(' | ')
              : 'No lab reports added yet.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1.5">
            <Hospital className="h-4 w-4 text-[#2260FF]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Preferred Hospitals &amp; Lifestyle
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {savedHospitals.length > 0
              ? `Saved care centers: ${savedHospitals.map((h) => h.name).join(', ')}. `
              : ''}
            {intakeSummary?.dietType || intakeSummary?.exerciseFrequency
              ? `Diet: ${intakeSummary.dietType || 'Not specified'} · Exercise: ${
                  intakeSummary.exerciseFrequency || 'Not specified'
                }.`
              : 'Save nearby hospitals or complete your lifestyle intake to personalize clinical context.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HealthHistoryScreen;
