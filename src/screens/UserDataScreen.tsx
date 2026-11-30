import React, { useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { CheckCircle2 } from 'lucide-react';
import { ScreenName, UserHealthFormData } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface UserDataScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const initialFormData: UserHealthFormData = {
  lifestyle: {
    middleName: '',
    gender: '',
    maritalStatus: '',
    exerciseFrequency: '',
    dietType: '',
    alcoholConsumption: false,
    smokingStatus: false,
    caffeineConsumption: false,
    sleepHours: '',
    eatOutFrequency: '',
    stressLevel: '',
    screenTime: '',
    hydrationLevel: '',
    exerciseEnvironment: '',
    transportationMode: '',
    workHoursPerDay: '',
    workType: '',
    socialActivities: '',
    hobbies: '',
    pets: '',
    typicalDailySteps: '',
    mealTiming: '',
    fastFoodConsumptionFrequency: '',
    nationality: '',
    languagesSpoken: '',
    occupation: '',
    educationLevel: '',
    contactPreference: '',
    emergencyContact: '',
    emergencyContactRelationship: '',
  },
  medicalHistory: {
    chronicDiseases: [],
    allergies: '',
    surgeries: '',
    injuries: '',
    medications: '',
    familyHistory: '',
    vaccinations: '',
    recentHospitalVisits: '',
    surgeriesDetails: '',
    familyHistoryDiseases: '',
    mentalHealthHistory: '',
    pastTrauma: '',
    visionProblems: '',
    hearingProblems: '',
    dentalIssues: '',
    recentInjuries: '',
    previousPregnancies: '',
  },
  symptoms: {
    symptoms: [],
    otherSymptoms: '',
    symptomsStartDate: '',
    severity: 0,
    frequency: '',
    triggers: '',
    symptomLocation: '',
    symptomDuration: '',
    aggravatingFactors: '',
    relievingFactors: '',
    additionalSymptoms: '',
    symptomOccurrenceTime: '',
    recentHealthCheckups: '',
    painScale: '',
    symptomSeverityExplanation: '',
    currentMedicationsForSymptoms: '',
  },
  physicalAttributes: {
    height: '',
    weight: '',
    bmi: '',
    bodyFatPercentage: '',
    chest: '',
    waist: '',
    hip: '',
    bodyType: '',
    skinTone: '',
    hairColor: '',
    eyeColor: '',
    dominantHand: '',
    preferredExerciseTime: '',
    pastInjuries: '',
    restingHeartRate: '',
    bloodPressure: '',
    bodyTemperature: '',
  },
  fitnessGoals: {
    goalWeight: '',
    preferredWorkoutType: '',
    workoutFrequency: '',
    dietaryPreferences: '',
    targetCalories: '',
    additionalGoals: '',
    trainerNeeded: false,
    gymMember: false,
    flexibilityGoal: '',
    muscleGainTarget: '',
    workoutIntensityPreference: '',
    enduranceImprovement: '',
    fitnessTrackerUsed: false,
    idealWorkoutTime: '',
    outdoorWorkoutPreference: false,
    groupWorkoutInterest: false,
    supplementsUsed: '',
  },
  mentalWellbeing: {
    stressCopingMechanisms: '',
    mentalHealthSupport: '',
    sleepQuality: '',
    anxietySymptoms: false,
    depressionSymptoms: false,
    socialSupport: '',
    meditationPractice: false,
    relaxationTechniques: '',
    recentEmotionalTrauma: '',
    gratitudePractice: false,
    selfEsteemLevel: '',
    hobbiesForRelaxation: '',
    burnoutSymptoms: false,
    sleepDisruptions: '',
    preferredRelaxationActivity: '',
    moodTrackingFrequency: '',
    professionalCounseling: false,
  },
};

const STAGE_NAMES = [
  '1. Lifestyle',
  '2. History',
  '3. Symptoms',
  '4. Vitals',
  '5. Fitness',
  '6. Mental',
  '7. Review',
];

const inputCls =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15';
const selectCls =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15';

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F6F8FB] px-3.5 py-2 text-sm text-slate-800 cursor-pointer">
    <span>{label}</span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 accent-[#2260FF]"
    />
  </label>
);

const UserDataScreen: React.FC<UserDataScreenProps> = ({ onNavigate }) => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const [currentStage, setCurrentStage] = useState(1);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [formData, setFormData] = useState<UserHealthFormData>(() => {
    try {
      const saved = localStorage.getItem('drgpt_user_health_data');
      return saved ? JSON.parse(saved) : initialFormData;
    } catch {
      return initialFormData;
    }
  });

  const handleInputChange = <K extends keyof UserHealthFormData>(
    stage: K,
    field: keyof UserHealthFormData[K],
    value: UserHealthFormData[K][keyof UserHealthFormData[K]]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [stage]: {
        ...prev[stage],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    try {
      localStorage.setItem('drgpt_user_health_data', JSON.stringify(formData));
      window.dispatchEvent(new CustomEvent('drgpt-local-sync'));
    } catch {
      // ignore
    }

    if (authReady && user && user.emailVerified) {
      const intakePath = `users/${user.uid}/intake/summary`;
      const intakeRef = doc(db, 'users', user.uid, 'intake', 'summary');
      const payload = {
        goalWeight: formData.fitnessGoals.goalWeight.slice(0, 32),
        preferredWorkoutType: formData.fitnessGoals.preferredWorkoutType.slice(0, 64),
        stressCopingMechanisms: formData.mentalWellbeing.stressCopingMechanisms.slice(0, 300),
        selfEsteemLevel: formData.mentalWellbeing.selfEsteemLevel.slice(0, 32),
        dietType: formData.lifestyle.dietType.slice(0, 100),
        exerciseFrequency: formData.lifestyle.exerciseFrequency.slice(0, 64),
        allergies: formData.medicalHistory.allergies.slice(0, 300),
        medications: formData.medicalHistory.medications.slice(0, 300),
      };

      try {
        await ensureUserProfile(user);
        const existingSnap = await getDoc(intakeRef);
        if (existingSnap.exists()) {
          await updateDoc(intakeRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(intakeRef, {
            ownerId: user.uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, intakePath);
      }
    }

    setSubmittedNotice(true);
    setTimeout(() => {
      onNavigate('HomeScreen');
    }, 900);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Patient Health Intake
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Step <span className="font-mono tabular-nums">{currentStage}</span> of{' '}
          <span className="font-mono tabular-nums">7</span> · Complete or skip sections at any time
        </p>
      </div>

      {/* Stage Stepper */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STAGE_NAMES.map((label, idx) => {
          const step = idx + 1;
          const active = step === currentStage;
          const completed = step < currentStage;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setCurrentStage(step)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#2260FF] text-white'
                  : completed
                  ? 'bg-[#EFF4FF] text-[#2260FF]'
                  : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7">
        {currentStage === 1 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Lifestyle and Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                placeholder="Middle Name"
                value={formData.lifestyle.middleName}
                onChange={(e) => handleInputChange('lifestyle', 'middleName', e.target.value)}
                className={inputCls}
              />
              <select
                value={formData.lifestyle.gender}
                onChange={(e) => handleInputChange('lifestyle', 'gender', e.target.value)}
                className={selectCls}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <select
                value={formData.lifestyle.maritalStatus}
                onChange={(e) => handleInputChange('lifestyle', 'maritalStatus', e.target.value)}
                className={selectCls}
              >
                <option value="">Select Marital Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
              <select
                value={formData.lifestyle.exerciseFrequency}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'exerciseFrequency', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Select Exercise Frequency</option>
                <option value="None">None</option>
                <option value="Rarely">Rarely</option>
                <option value="Weekly">Weekly</option>
                <option value="Daily">Daily</option>
              </select>
              <input
                placeholder="Diet Type"
                value={formData.lifestyle.dietType}
                onChange={(e) => handleInputChange('lifestyle', 'dietType', e.target.value)}
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Daily Screen Time (hours)"
                value={formData.lifestyle.screenTime}
                onChange={(e) => handleInputChange('lifestyle', 'screenTime', e.target.value)}
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Hydration Level (glasses of water)"
                value={formData.lifestyle.hydrationLevel}
                onChange={(e) => handleInputChange('lifestyle', 'hydrationLevel', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Exercise Environment (e.g., home, gym)"
                value={formData.lifestyle.exerciseEnvironment}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'exerciseEnvironment', e.target.value)
                }
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Average Daily Steps"
                value={formData.lifestyle.typicalDailySteps}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'typicalDailySteps', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.lifestyle.transportationMode}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'transportationMode', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Mode of Transportation</option>
                <option value="Walking">Walking</option>
                <option value="Driving">Driving</option>
                <option value="Cycling">Cycling</option>
                <option value="Public Transport">Public Transport</option>
              </select>
              <select
                value={formData.lifestyle.fastFoodConsumptionFrequency}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'fastFoodConsumptionFrequency', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Fast Food Frequency</option>
                <option value="Never">Never</option>
                <option value="Occasionally">Occasionally</option>
                <option value="Weekly">Weekly</option>
                <option value="Daily">Daily</option>
              </select>
              <input
                placeholder="Hobbies (comma-separated)"
                value={formData.lifestyle.hobbies}
                onChange={(e) => handleInputChange('lifestyle', 'hobbies', e.target.value)}
                className={inputCls}
              />
              <input
                type="tel"
                placeholder="Emergency Contact"
                value={formData.lifestyle.emergencyContact}
                onChange={(e) => handleInputChange('lifestyle', 'emergencyContact', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Relationship with Emergency Contact"
                value={formData.lifestyle.emergencyContactRelationship}
                onChange={(e) =>
                  handleInputChange('lifestyle', 'emergencyContactRelationship', e.target.value)
                }
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <ToggleRow
                label="Do you consume alcohol?"
                checked={formData.lifestyle.alcoholConsumption}
                onChange={(v) => handleInputChange('lifestyle', 'alcoholConsumption', v)}
              />
              <ToggleRow
                label="Do you smoke?"
                checked={formData.lifestyle.smokingStatus}
                onChange={(v) => handleInputChange('lifestyle', 'smokingStatus', v)}
              />
            </div>
          </div>
        )}

        {currentStage === 2 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">Medical History</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                placeholder="Chronic Diseases (comma-separated)"
                value={formData.medicalHistory.chronicDiseases.join(', ')}
                onChange={(e) =>
                  handleInputChange(
                    'medicalHistory',
                    'chronicDiseases',
                    e.target.value.split(',').map((s) => s.trim())
                  )
                }
                className={inputCls}
              />
              <input
                placeholder="Allergies"
                value={formData.medicalHistory.allergies}
                onChange={(e) => handleInputChange('medicalHistory', 'allergies', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Medications"
                value={formData.medicalHistory.medications}
                onChange={(e) => handleInputChange('medicalHistory', 'medications', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Vaccinations (e.g., COVID, Flu)"
                value={formData.medicalHistory.vaccinations}
                onChange={(e) =>
                  handleInputChange('medicalHistory', 'vaccinations', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Details of Recent Surgeries"
                value={formData.medicalHistory.surgeriesDetails}
                onChange={(e) =>
                  handleInputChange('medicalHistory', 'surgeriesDetails', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Family History of Diseases (comma-separated)"
                value={formData.medicalHistory.familyHistoryDiseases}
                onChange={(e) =>
                  handleInputChange('medicalHistory', 'familyHistoryDiseases', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.medicalHistory.visionProblems}
                onChange={(e) =>
                  handleInputChange('medicalHistory', 'visionProblems', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Vision Problems</option>
                <option value="None">None</option>
                <option value="Myopia">Myopia</option>
                <option value="Hyperopia">Hyperopia</option>
                <option value="Astigmatism">Astigmatism</option>
              </select>
              <input
                placeholder="Details of Recent Injuries"
                value={formData.medicalHistory.recentInjuries}
                onChange={(e) =>
                  handleInputChange('medicalHistory', 'recentInjuries', e.target.value)
                }
                className={inputCls}
              />
            </div>
          </div>
        )}

        {currentStage === 3 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">Symptoms</h3>
            <ToggleRow
              label="Currently experiencing fever?"
              checked={formData.symptoms.symptoms.includes('Fever')}
              onChange={(checked) =>
                handleInputChange(
                  'symptoms',
                  'symptoms',
                  checked
                    ? [...formData.symptoms.symptoms, 'Fever']
                    : formData.symptoms.symptoms.filter((s) => s !== 'Fever')
                )
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                placeholder="Triggers (e.g., cold, stress)"
                value={formData.symptoms.triggers}
                onChange={(e) => handleInputChange('symptoms', 'triggers', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Symptom Frequency (e.g., daily, weekly)"
                value={formData.symptoms.frequency}
                onChange={(e) => handleInputChange('symptoms', 'frequency', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Location of Symptom (e.g., head, chest)"
                value={formData.symptoms.symptomLocation}
                onChange={(e) => handleInputChange('symptoms', 'symptomLocation', e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Duration of Symptom (e.g., 2 weeks)"
                value={formData.symptoms.symptomDuration}
                onChange={(e) => handleInputChange('symptoms', 'symptomDuration', e.target.value)}
                className={inputCls}
              />
              <select
                value={formData.symptoms.painScale}
                onChange={(e) => handleInputChange('symptoms', 'painScale', e.target.value)}
                className={selectCls}
              >
                <option value="">Pain Scale (0-10)</option>
                {Array.from({ length: 11 }, (_, num) => (
                  <option key={num} value={String(num)}>
                    {num}
                  </option>
                ))}
              </select>
              <input
                placeholder="Aggravating Factors"
                value={formData.symptoms.aggravatingFactors}
                onChange={(e) =>
                  handleInputChange('symptoms', 'aggravatingFactors', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Current Medications for Symptoms"
                value={formData.symptoms.currentMedicationsForSymptoms}
                onChange={(e) =>
                  handleInputChange('symptoms', 'currentMedicationsForSymptoms', e.target.value)
                }
                className={`${inputCls} md:col-span-2`}
              />
            </div>
          </div>
        )}

        {currentStage === 4 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Physical Attributes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                type="number"
                placeholder="Height (cm)"
                value={formData.physicalAttributes.height}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'height', e.target.value)
                }
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Weight (kg)"
                value={formData.physicalAttributes.weight}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'weight', e.target.value)
                }
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Body Fat Percentage"
                value={formData.physicalAttributes.bodyFatPercentage}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'bodyFatPercentage', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.physicalAttributes.bodyType}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'bodyType', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Select Body Type</option>
                <option value="Ectomorph">Ectomorph</option>
                <option value="Mesomorph">Mesomorph</option>
                <option value="Endomorph">Endomorph</option>
              </select>
              <input
                placeholder="Dominant Hand"
                value={formData.physicalAttributes.dominantHand}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'dominantHand', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Preferred Exercise Time"
                value={formData.physicalAttributes.preferredExerciseTime}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'preferredExerciseTime', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Past Injuries"
                value={formData.physicalAttributes.pastInjuries}
                onChange={(e) =>
                  handleInputChange('physicalAttributes', 'pastInjuries', e.target.value)
                }
                className={`${inputCls} md:col-span-2`}
              />
            </div>
          </div>
        )}

        {currentStage === 5 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">Fitness Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                type="number"
                placeholder="Goal Weight (kg)"
                value={formData.fitnessGoals.goalWeight}
                onChange={(e) => handleInputChange('fitnessGoals', 'goalWeight', e.target.value)}
                className={inputCls}
              />
              <select
                value={formData.fitnessGoals.preferredWorkoutType}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'preferredWorkoutType', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Preferred Workout Type</option>
                <option value="Cardio">Cardio</option>
                <option value="Strength">Strength</option>
                <option value="Flexibility">Flexibility</option>
              </select>
              <input
                type="number"
                placeholder="Workout Frequency (times/week)"
                value={formData.fitnessGoals.workoutFrequency}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'workoutFrequency', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Dietary Preferences"
                value={formData.fitnessGoals.dietaryPreferences}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'dietaryPreferences', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Flexibility Goal (e.g., splits, yoga)"
                value={formData.fitnessGoals.flexibilityGoal}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'flexibilityGoal', e.target.value)
                }
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Muscle Gain Target (kg)"
                value={formData.fitnessGoals.muscleGainTarget}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'muscleGainTarget', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.fitnessGoals.workoutIntensityPreference}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'workoutIntensityPreference', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Workout Intensity Preference</option>
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
              </select>
              <input
                placeholder="Ideal Workout Time (e.g., morning, evening)"
                value={formData.fitnessGoals.idealWorkoutTime}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'idealWorkoutTime', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Supplements Used (comma-separated)"
                value={formData.fitnessGoals.supplementsUsed}
                onChange={(e) =>
                  handleInputChange('fitnessGoals', 'supplementsUsed', e.target.value)
                }
                className={`${inputCls} md:col-span-2`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <ToggleRow
                label="Do you need a personal trainer?"
                checked={formData.fitnessGoals.trainerNeeded}
                onChange={(v) => handleInputChange('fitnessGoals', 'trainerNeeded', v)}
              />
              <ToggleRow
                label="Are you a gym member?"
                checked={formData.fitnessGoals.gymMember}
                onChange={(v) => handleInputChange('fitnessGoals', 'gymMember', v)}
              />
              <ToggleRow
                label="Do you use a fitness tracker?"
                checked={formData.fitnessGoals.fitnessTrackerUsed}
                onChange={(v) => handleInputChange('fitnessGoals', 'fitnessTrackerUsed', v)}
              />
              <ToggleRow
                label="Do you prefer outdoor workouts?"
                checked={formData.fitnessGoals.outdoorWorkoutPreference}
                onChange={(v) => handleInputChange('fitnessGoals', 'outdoorWorkoutPreference', v)}
              />
            </div>
          </div>
        )}

        {currentStage === 6 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">Mental Wellbeing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <input
                placeholder="Stress Coping Mechanisms"
                value={formData.mentalWellbeing.stressCopingMechanisms}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'stressCopingMechanisms', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.mentalWellbeing.mentalHealthSupport}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'mentalHealthSupport', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Mental Health Support Type</option>
                <option value="Therapy">Therapy</option>
                <option value="Self-help">Self-help</option>
                <option value="Support Groups">Support Groups</option>
              </select>
              <input
                type="number"
                placeholder="Social Support (close friends/family count)"
                value={formData.mentalWellbeing.socialSupport}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'socialSupport', e.target.value)
                }
                className={inputCls}
              />
              <input
                placeholder="Relaxation Techniques (e.g., deep breathing)"
                value={formData.mentalWellbeing.relaxationTechniques}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'relaxationTechniques', e.target.value)
                }
                className={inputCls}
              />
              <select
                value={formData.mentalWellbeing.selfEsteemLevel}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'selfEsteemLevel', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Self-Esteem Level</option>
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
              </select>
              <input
                placeholder="Preferred Relaxation Activity"
                value={formData.mentalWellbeing.preferredRelaxationActivity}
                onChange={(e) =>
                  handleInputChange(
                    'mentalWellbeing',
                    'preferredRelaxationActivity',
                    e.target.value
                  )
                }
                className={inputCls}
              />
              <select
                value={formData.mentalWellbeing.moodTrackingFrequency}
                onChange={(e) =>
                  handleInputChange('mentalWellbeing', 'moodTrackingFrequency', e.target.value)
                }
                className={selectCls}
              >
                <option value="">Mood Tracking Frequency</option>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Occasionally">Occasionally</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <ToggleRow
                label="Do you meditate?"
                checked={formData.mentalWellbeing.meditationPractice}
                onChange={(v) => handleInputChange('mentalWellbeing', 'meditationPractice', v)}
              />
              <ToggleRow
                label="Experience burnout symptoms?"
                checked={formData.mentalWellbeing.burnoutSymptoms}
                onChange={(v) => handleInputChange('mentalWellbeing', 'burnoutSymptoms', v)}
              />
              <ToggleRow
                label="Attend professional counseling?"
                checked={formData.mentalWellbeing.professionalCounseling}
                onChange={(v) => handleInputChange('mentalWellbeing', 'professionalCounseling', v)}
              />
            </div>
          </div>
        )}

        {currentStage === 7 && (
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">Review &amp; Submit</h3>
              <p className="mt-1 text-sm text-slate-500">
                Confirm your intake summary before saving to your health profile.
              </p>
            </div>

            <dl className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-[#F6F8FB] text-sm">
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-slate-500">Fitness Goal Weight</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formData.fitnessGoals.goalWeight
                    ? `${formData.fitnessGoals.goalWeight} kg`
                    : 'Not specified'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-slate-500">Preferred Workout</dt>
                <dd className="font-medium text-slate-900">
                  {formData.fitnessGoals.preferredWorkoutType || 'Not specified'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-slate-500">Stress Coping</dt>
                <dd className="font-medium text-slate-900">
                  {formData.mentalWellbeing.stressCopingMechanisms || 'Not specified'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-slate-500">Self-Esteem Level</dt>
                <dd className="font-medium text-slate-900">
                  {formData.mentalWellbeing.selfEsteemLevel || 'Not specified'}
                </dd>
              </div>
            </dl>

            {submittedNotice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Submission successful! Your intake summary has been saved.</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full min-h-[48px] rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
            >
              Submit Health Intake
            </button>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {currentStage > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStage((p) => p - 1)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Back
            </button>
          ) : (
            <span />
          )}

          {currentStage < 7 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCurrentStage((p) => p + 1)}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => setCurrentStage((p) => p + 1)}
                className="min-h-[44px] rounded-xl bg-[#2260FF] px-6 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDataScreen;
