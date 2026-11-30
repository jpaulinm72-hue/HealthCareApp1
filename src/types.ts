export type ScreenName =
  | 'WelcomeScreen'
  | 'AuthScreen'
  | 'LoginScreen'
  | 'ForgotPassword'
  | 'CreateAccount'
  | 'NotificationsScreen'
  | 'UserDataScreen'
  | 'HomeScreen'
  | 'NearbyHospitalsScreen'
  | 'FindDoctorScreen'
  | 'ProfileScreen'
  | 'PrescriptionsScreen'
  | 'LabResultsScreen'
  | 'InsuranceScreen'
  | 'EmergencyScreen'
  | 'ChatScreen'
  | 'HealthTipsScreen'
  | 'HealthHistoryScreen'
  | 'SettingsScreen'
  | 'AppointmentsScreen';

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  hospitalName?: string;
  hospitalAddress?: string;
  hospitalPlaceId?: string;
  doctorName?: string;
  notes?: string;
}

export interface AppointmentPrefill {
  title?: string;
  hospitalName?: string;
  hospitalAddress?: string;
  hospitalPlaceId?: string;
  doctorName?: string;
  notes?: string;
}

export type ConsultSuggestedAction =
  | 'none'
  | 'find_hospital'
  | 'book_appointment'
  | 'prescriptions'
  | 'lab_results'
  | 'emergency';

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  urgency?: 'routine' | 'soon' | 'urgent';
  suggestedAction?: ConsultSuggestedAction;
}

export interface HospitalPlace {
  placeId: string;
  name: string;
  address: string;
  fullAddress?: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  phone: string;
  openNow: boolean | null;
  rating: number | null;
  userRatingCount: number | null;
  businessStatus: string;
  websiteUri: string;
  googleMapsUri: string;
  directionsUri: string;
  facilityType: string;
}

export interface SavedHospital {
  id: string;
  placeId: string;
  name: string;
  address: string;
  phone: string;
  facilityType: string;
  googleMapsUri: string;
  websiteUri: string;
  rating?: number | null;
}

export interface PrescriptionItem {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  prescriber: string;
  pharmacyName: string;
  date: string;
  refillsLeft: number;
  refillRequested: boolean;
}

export interface LabResultItem {
  id: string;
  test: string;
  result: string;
  date: string;
  clinician: string;
  facilityName: string;
  reference: string;
  notes: string;
}

export interface InsurancePolicyData {
  provider: string;
  planName: string;
  policyNumber: string;
  groupNumber: string;
  validUntil: string;
  memberName: string;
  preferredHospital: string;
}

export interface UserNotificationItem {
  id: string;
  title: string;
  category: string;
  time: string;
  description: string;
  read: boolean;
}

export interface ProfileInfo {
  name: string;
  gender: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  height: string;
  weight: string;
  smokes: boolean;
  drinksAlcohol: boolean;
  avatar: string;
  userId: string;
  chronicDiseases: string;
  allergies: string;
  medications: string;
  surgicalHistory: string;
  familyHistory: string;
  exerciseFrequency: string;
  dietType: string;
  lifestyleNotes: string;
  symptomList: string;
}

export interface UserHealthFormData {
  lifestyle: {
    middleName: string;
    gender: string;
    maritalStatus: string;
    exerciseFrequency: string;
    dietType: string;
    alcoholConsumption: boolean;
    smokingStatus: boolean;
    caffeineConsumption: boolean;
    sleepHours: string;
    eatOutFrequency: string;
    stressLevel: string;
    screenTime: string;
    hydrationLevel: string;
    exerciseEnvironment: string;
    transportationMode: string;
    workHoursPerDay: string;
    workType: string;
    socialActivities: string;
    hobbies: string;
    pets: string;
    typicalDailySteps: string;
    mealTiming: string;
    fastFoodConsumptionFrequency: string;
    nationality: string;
    languagesSpoken: string;
    occupation: string;
    educationLevel: string;
    contactPreference: string;
    emergencyContact: string;
    emergencyContactRelationship: string;
  };
  medicalHistory: {
    chronicDiseases: string[];
    allergies: string;
    surgeries: string;
    injuries: string;
    medications: string;
    familyHistory: string;
    vaccinations: string;
    recentHospitalVisits: string;
    surgeriesDetails: string;
    familyHistoryDiseases: string;
    mentalHealthHistory: string;
    pastTrauma: string;
    visionProblems: string;
    hearingProblems: string;
    dentalIssues: string;
    recentInjuries: string;
    previousPregnancies: string;
  };
  symptoms: {
    symptoms: string[];
    otherSymptoms: string;
    symptomsStartDate: string;
    severity: number;
    frequency: string;
    triggers: string;
    symptomLocation: string;
    symptomDuration: string;
    aggravatingFactors: string;
    relievingFactors: string;
    additionalSymptoms: string;
    symptomOccurrenceTime: string;
    recentHealthCheckups: string;
    painScale: string;
    symptomSeverityExplanation: string;
    currentMedicationsForSymptoms: string;
  };
  physicalAttributes: {
    height: string;
    weight: string;
    bmi: string;
    bodyFatPercentage: string;
    chest: string;
    waist: string;
    hip: string;
    bodyType: string;
    skinTone: string;
    hairColor: string;
    eyeColor: string;
    dominantHand: string;
    preferredExerciseTime: string;
    pastInjuries: string;
    restingHeartRate: string;
    bloodPressure: string;
    bodyTemperature: string;
  };
  fitnessGoals: {
    goalWeight: string;
    preferredWorkoutType: string;
    workoutFrequency: string;
    dietaryPreferences: string;
    targetCalories: string;
    additionalGoals: string;
    trainerNeeded: boolean;
    gymMember: boolean;
    flexibilityGoal: string;
    muscleGainTarget: string;
    workoutIntensityPreference: string;
    enduranceImprovement: string;
    fitnessTrackerUsed: boolean;
    idealWorkoutTime: string;
    outdoorWorkoutPreference: boolean;
    groupWorkoutInterest: boolean;
    supplementsUsed: string;
  };
  mentalWellbeing: {
    stressCopingMechanisms: string;
    mentalHealthSupport: string;
    sleepQuality: string;
    anxietySymptoms: boolean;
    depressionSymptoms: boolean;
    socialSupport: string;
    meditationPractice: boolean;
    relaxationTechniques: string;
    recentEmotionalTrauma: string;
    gratitudePractice: boolean;
    selfEsteemLevel: string;
    hobbiesForRelaxation: string;
    burnoutSymptoms: boolean;
    sleepDisruptions: string;
    preferredRelaxationActivity: string;
    moodTrackingFrequency: string;
    professionalCounseling: boolean;
  };
}
