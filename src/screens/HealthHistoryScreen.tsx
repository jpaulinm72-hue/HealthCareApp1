import React, { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { FileText, ArrowRight } from 'lucide-react';
import { ScreenName, UserHealthFormData } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface HealthHistoryScreenProps {
  onNavigate?: (screen: ScreenName) => void;
}

interface IntakeSummary {
  allergies?: string;
  medications?: string;
  dietType?: string;
  exerciseFrequency?: string;
  goalWeight?: string;
  preferredWorkoutType?: string;
}

const HealthHistoryScreen: React.FC<HealthHistoryScreenProps> = ({ onNavigate }) => {
  const { user, authReady } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);
  const [intake, setIntake] = useState<IntakeSummary | null>(() => {
    try {
      const saved = localStorage.getItem('drgpt_user_health_data');
      if (!saved) return null;
      const parsed: UserHealthFormData = JSON.parse(saved);
      return {
        allergies: parsed.medicalHistory?.allergies,
        medications: parsed.medicalHistory?.medications,
        dietType: parsed.lifestyle?.dietType,
        exerciseFrequency: parsed.lifestyle?.exerciseFrequency,
        goalWeight: parsed.fitnessGoals?.goalWeight,
        preferredWorkoutType: parsed.fitnessGoals?.preferredWorkoutType,
      };
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!useFirestore || !user) return;
    const intakePath = `users/${user.uid}/intake/summary`;
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid, 'intake', 'summary'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setIntake({
            allergies: String(data.allergies || ''),
            medications: String(data.medications || ''),
            dietType: String(data.dietType || ''),
            exerciseFrequency: String(data.exerciseFrequency || ''),
            goalWeight: String(data.goalWeight || ''),
            preferredWorkoutType: String(data.preferredWorkoutType || ''),
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, intakePath);
      }
    );
    return () => unsubscribe();
  }, [useFirestore, user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Health History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Summary of medical conditions, allergies, medications, and surgical notes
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
            {intake?.allergies
              ? `Recorded allergies: ${intake.allergies}.`
              : 'List of diagnosed medical conditions, e.g., Diabetes, Hypertension, or seasonal allergies.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Current Medications
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {intake?.medications
              ? intake.medications
              : 'No active intake medications recorded yet. Update your intake form to keep this current.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Previous Surgeries
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Details about any previous surgeries, hospitalizations, or procedures you may have had.
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Family History &amp; Lifestyle
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {intake?.dietType || intake?.exerciseFrequency
              ? `Diet: ${intake.dietType || 'Not specified'} · Exercise: ${intake.exerciseFrequency || 'Not specified'}.`
              : 'Relevant family medical history and preventive lifestyle notes.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HealthHistoryScreen;
