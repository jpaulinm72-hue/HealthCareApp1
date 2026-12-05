import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Appointment,
  HospitalPlace,
  InsurancePolicyData,
  LabResultItem,
  PrescriptionItem,
  ProfileInfo,
  SavedHospital,
  UserNotificationItem,
} from '../types';
import { useFirebase } from './FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface IntakeSummary {
  goalWeight: string;
  preferredWorkoutType: string;
  stressCopingMechanisms: string;
  selfEsteemLevel: string;
  dietType: string;
  exerciseFrequency: string;
  allergies: string;
  medications: string;
}

const DEFAULT_PRESCRIPTIONS: PrescriptionItem[] = [
  {
    id: 'rx_default_1',
    name: 'Aspirin',
    dosage: '100mg',
    schedule: 'Once daily with food',
    prescriber: 'Dr. John Smith',
    pharmacyName: 'Primary Care Pharmacy',
    date: '2025-01-12',
    refillsLeft: 2,
    refillRequested: false,
  },
  {
    id: 'rx_default_2',
    name: 'Metformin',
    dosage: '500mg',
    schedule: 'Twice daily with meals',
    prescriber: 'Dr. Sunita Rao',
    pharmacyName: 'Primary Care Pharmacy',
    date: '2025-02-15',
    refillsLeft: 1,
    refillRequested: false,
  },
];

const DEFAULT_LAB_RESULTS: LabResultItem[] = [
  {
    id: 'lab_default_1',
    test: 'Complete Blood Panel (CBC)',
    result: 'Normal',
    date: '2025-01-12',
    clinician: 'Dr. Sunita Rao',
    facilityName: 'Central Diagnostic Lab',
    reference: 'WBC 5.8 · RBC 4.7 · Hgb 14.2 g/dL',
    notes: 'All hematology markers fall comfortably within standard reference ranges.',
  },
  {
    id: 'lab_default_2',
    test: 'Chest X-Ray Screening',
    result: 'No Issues',
    date: '2025-02-15',
    clinician: 'Dr. John Smith',
    facilityName: 'Heart & Vascular Imaging',
    reference: 'Clear lung fields · Normal silhouette',
    notes: 'No acute cardiopulmonary abnormalities identified during imaging review.',
  },
];

const DEFAULT_INSURANCE: InsurancePolicyData = {
  provider: 'HealthSecure',
  planName: 'Comprehensive Care PPO',
  policyNumber: 'HS123456789',
  groupNumber: 'GRP-4820',
  validUntil: '2026-12-31',
  memberName: 'Patient Member',
  preferredHospital: '',
};

const DEFAULT_NOTIFICATIONS: UserNotificationItem[] = [
  {
    id: 'notif_default_1',
    title: 'Lab Results Ready',
    category: 'Diagnostics',
    time: 'Today',
    description: 'Your recent Complete Blood Panel (CBC) report is ready for review.',
    read: false,
  },
  {
    id: 'notif_default_2',
    title: 'Daily Hydration Tip',
    category: 'Wellness',
    time: 'Yesterday',
    description: 'Drink at least 8 glasses of water today for steady hydration.',
    read: true,
  },
  {
    id: 'notif_default_3',
    title: 'Insurance Coverage Active',
    category: 'Coverage',
    time: '3 days ago',
    description: 'Your insurance card is ready for hospital check-in.',
    read: true,
  },
];

const LS_KEYS = {
  appointments: 'drgpt_appointments',
  hospitals: 'drgpt_saved_hospitals',
  prescriptions: 'drgpt_prescriptions',
  labResults: 'drgpt_lab_results',
  insurance: 'drgpt_insurance_policy',
  notifications: 'drgpt_notifications',
  profile: 'drgpt_profile_info',
  intake: 'drgpt_user_health_data',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `doc_${Date.now()}`;
}

interface CareDataContextValue {
  useFirestore: boolean;
  appointments: Appointment[];
  savedHospitals: SavedHospital[];
  prescriptions: PrescriptionItem[];
  labResults: LabResultItem[];
  insurance: InsurancePolicyData;
  notifications: UserNotificationItem[];
  profile: Partial<ProfileInfo> | null;
  intakeSummary: IntakeSummary | null;
  unreadNotificationsCount: number;
  addNotification: (item: Omit<UserNotificationItem, 'id' | 'read'>) => Promise<void>;
  markNotificationRead: (id: string, read?: boolean) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  saveAppointment: (apt: Omit<Appointment, 'id'>) => Promise<void>;
  removeAppointment: (id: string) => Promise<void>;
  saveHospitalBookmark: (place: HospitalPlace) => Promise<void>;
  removeHospitalBookmark: (hospitalIdOrPlaceId: string) => Promise<void>;
  isHospitalSaved: (placeId: string) => boolean;
  addPrescription: (item: Omit<PrescriptionItem, 'id' | 'refillRequested'>) => Promise<void>;
  togglePrescriptionRefill: (item: PrescriptionItem) => Promise<void>;
  updatePrescriptionPharmacy: (id: string, pharmacyName: string) => Promise<void>;
  addLabResult: (item: Omit<LabResultItem, 'id'>) => Promise<void>;
  saveInsurancePolicy: (policy: InsurancePolicyData) => Promise<void>;
  buildPatientConsultContext: () => Record<string, unknown>;
}

const CareDataContext = createContext<CareDataContextValue>({} as CareDataContextValue);

export const CareDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);

  const refreshLocalProfileAndIntake = useCallback(() => {
    setProfile(loadJson<Partial<ProfileInfo> | null>(LS_KEYS.profile, null));
    const parsed = loadJson<{
      medicalHistory?: { allergies?: string; medications?: string };
      lifestyle?: { dietType?: string; exerciseFrequency?: string };
      fitnessGoals?: { goalWeight?: string; preferredWorkoutType?: string };
      mentalWellbeing?: { stressCopingMechanisms?: string; selfEsteemLevel?: string };
    } | null>(LS_KEYS.intake, null);
    if (parsed) {
      setIntakeSummary({
        goalWeight: parsed.fitnessGoals?.goalWeight || '',
        preferredWorkoutType: parsed.fitnessGoals?.preferredWorkoutType || '',
        stressCopingMechanisms: parsed.mentalWellbeing?.stressCopingMechanisms || '',
        selfEsteemLevel: parsed.mentalWellbeing?.selfEsteemLevel || '',
        dietType: parsed.lifestyle?.dietType || '',
        exerciseFrequency: parsed.lifestyle?.exerciseFrequency || '',
        allergies: parsed.medicalHistory?.allergies || '',
        medications: parsed.medicalHistory?.medications || '',
      });
    }
  }, []);

  useEffect(() => {
    const handler = () => refreshLocalProfileAndIntake();
    window.addEventListener('drgpt-local-sync', handler);
    return () => window.removeEventListener('drgpt-local-sync', handler);
  }, [refreshLocalProfileAndIntake]);

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadJson(LS_KEYS.appointments, [])
  );
  const [savedHospitals, setSavedHospitals] = useState<SavedHospital[]>(() =>
    loadJson(LS_KEYS.hospitals, [])
  );
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(() =>
    loadJson(LS_KEYS.prescriptions, DEFAULT_PRESCRIPTIONS)
  );
  const [labResults, setLabResults] = useState<LabResultItem[]>(() =>
    loadJson(LS_KEYS.labResults, DEFAULT_LAB_RESULTS)
  );
  const [insurance, setInsurance] = useState<InsurancePolicyData>(() =>
    loadJson(LS_KEYS.insurance, DEFAULT_INSURANCE)
  );
  const [notifications, setNotifications] = useState<UserNotificationItem[]>(() =>
    loadJson(LS_KEYS.notifications, DEFAULT_NOTIFICATIONS)
  );
  const [profile, setProfile] = useState<Partial<ProfileInfo> | null>(() =>
    loadJson<Partial<ProfileInfo> | null>(LS_KEYS.profile, null)
  );
  const [intakeSummary, setIntakeSummary] = useState<IntakeSummary | null>(() => {
    const parsed = loadJson<{
      medicalHistory?: { allergies?: string; medications?: string };
      lifestyle?: { dietType?: string; exerciseFrequency?: string };
      fitnessGoals?: { goalWeight?: string; preferredWorkoutType?: string };
      mentalWellbeing?: { stressCopingMechanisms?: string; selfEsteemLevel?: string };
    } | null>(LS_KEYS.intake, null);
    if (!parsed) return null;
    return {
      goalWeight: parsed.fitnessGoals?.goalWeight || '',
      preferredWorkoutType: parsed.fitnessGoals?.preferredWorkoutType || '',
      stressCopingMechanisms: parsed.mentalWellbeing?.stressCopingMechanisms || '',
      selfEsteemLevel: parsed.mentalWellbeing?.selfEsteemLevel || '',
      dietType: parsed.lifestyle?.dietType || '',
      exerciseFrequency: parsed.lifestyle?.exerciseFrequency || '',
      allergies: parsed.medicalHistory?.allergies || '',
      medications: parsed.medicalHistory?.medications || '',
    };
  });

  // Sync from Firestore when signed in & verified
  useEffect(() => {
    if (!useFirestore || !user) return;
    const uid = user.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setProfile({
            name: String(d.name || user.displayName || ''),
            email: String(d.email || user.email || ''),
            gender: String(d.gender || ''),
            dateOfBirth: String(d.dateOfBirth || ''),
            phone: String(d.phone || ''),
            height: String(d.height || ''),
            weight: String(d.weight || ''),
            smokes: Boolean(d.smokes),
            drinksAlcohol: Boolean(d.drinksAlcohol),
            avatar: String(d.avatar || user.photoURL || ''),
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    );

    const unsubIntake = onSnapshot(
      doc(db, 'users', uid, 'intake', 'summary'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setIntakeSummary({
            goalWeight: String(d.goalWeight || ''),
            preferredWorkoutType: String(d.preferredWorkoutType || ''),
            stressCopingMechanisms: String(d.stressCopingMechanisms || ''),
            selfEsteemLevel: String(d.selfEsteemLevel || ''),
            dietType: String(d.dietType || ''),
            exerciseFrequency: String(d.exerciseFrequency || ''),
            allergies: String(d.allergies || ''),
            medications: String(d.medications || ''),
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${uid}/intake/summary`);
      }
    );

    const unsubAppointments = onSnapshot(
      query(collection(db, 'users', uid, 'appointments'), where('ownerId', '==', uid)),
      (snapshot) => {
        setAppointments(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              date: String(data.date || ''),
              time: String(data.time || ''),
              hospitalName: data.hospitalName ? String(data.hospitalName) : undefined,
              hospitalAddress: data.hospitalAddress ? String(data.hospitalAddress) : undefined,
              hospitalPlaceId: data.hospitalPlaceId ? String(data.hospitalPlaceId) : undefined,
              doctorName: data.doctorName ? String(data.doctorName) : undefined,
              notes: data.notes ? String(data.notes) : undefined,
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/appointments`);
      }
    );

    const unsubHospitals = onSnapshot(
      query(collection(db, 'users', uid, 'hospitals'), where('ownerId', '==', uid)),
      (snapshot) => {
        setSavedHospitals(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              placeId: String(data.placeId || ''),
              name: String(data.name || ''),
              address: String(data.address || ''),
              phone: String(data.phone || ''),
              facilityType: String(data.facilityType || 'Hospital'),
              googleMapsUri: String(data.googleMapsUri || ''),
              websiteUri: String(data.websiteUri || ''),
              rating: typeof data.rating === 'number' ? data.rating : null,
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/hospitals`);
      }
    );

    const unsubPrescriptions = onSnapshot(
      query(collection(db, 'users', uid, 'prescriptions'), where('ownerId', '==', uid)),
      (snapshot) => {
        if (snapshot.empty) {
          setPrescriptions(DEFAULT_PRESCRIPTIONS);
          return;
        }
        setPrescriptions(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              dosage: String(data.dosage || ''),
              schedule: String(data.schedule || ''),
              prescriber: String(data.prescriber || ''),
              pharmacyName: String(data.pharmacyName || ''),
              date: String(data.date || ''),
              refillsLeft: Number(data.refillsLeft ?? 0),
              refillRequested: Boolean(data.refillRequested),
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/prescriptions`);
      }
    );

    const unsubLabResults = onSnapshot(
      query(collection(db, 'users', uid, 'labResults'), where('ownerId', '==', uid)),
      (snapshot) => {
        if (snapshot.empty) {
          setLabResults(DEFAULT_LAB_RESULTS);
          return;
        }
        setLabResults(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              test: String(data.test || ''),
              result: String(data.result || ''),
              date: String(data.date || ''),
              clinician: String(data.clinician || ''),
              facilityName: String(data.facilityName || ''),
              reference: String(data.reference || ''),
              notes: String(data.notes || ''),
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/labResults`);
      }
    );

    const unsubInsurance = onSnapshot(
      doc(db, 'users', uid, 'insurance', 'primary'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setInsurance({
            provider: String(d.provider || DEFAULT_INSURANCE.provider),
            planName: String(d.planName || DEFAULT_INSURANCE.planName),
            policyNumber: String(d.policyNumber || DEFAULT_INSURANCE.policyNumber),
            groupNumber: String(d.groupNumber || DEFAULT_INSURANCE.groupNumber),
            validUntil: String(d.validUntil || DEFAULT_INSURANCE.validUntil),
            memberName: String(d.memberName || user.displayName || DEFAULT_INSURANCE.memberName),
            preferredHospital: String(d.preferredHospital || ''),
          });
        } else {
          setInsurance((prev) => ({
            ...prev,
            memberName: user.displayName || prev.memberName,
          }));
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${uid}/insurance/primary`);
      }
    );

    const unsubNotifications = onSnapshot(
      query(collection(db, 'users', uid, 'notifications'), where('ownerId', '==', uid)),
      (snapshot) => {
        if (snapshot.empty) {
          setNotifications(DEFAULT_NOTIFICATIONS);
          return;
        }
        setNotifications(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              category: String(data.category || 'Care'),
              time: String(data.time || 'Just now'),
              description: String(data.description || ''),
              read: Boolean(data.read),
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/notifications`);
      }
    );

    return () => {
      unsubProfile();
      unsubIntake();
      unsubAppointments();
      unsubHospitals();
      unsubPrescriptions();
      unsubLabResults();
      unsubInsurance();
      unsubNotifications();
    };
  }, [useFirestore, user]);

  // Persist guest sessions cleanly to localStorage
  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.appointments, appointments);
  }, [appointments, useFirestore]);

  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.hospitals, savedHospitals);
  }, [savedHospitals, useFirestore]);

  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.prescriptions, prescriptions);
  }, [prescriptions, useFirestore]);

  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.labResults, labResults);
  }, [labResults, useFirestore]);

  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.insurance, insurance);
  }, [insurance, useFirestore]);

  useEffect(() => {
    if (!useFirestore) saveJson(LS_KEYS.notifications, notifications);
  }, [notifications, useFirestore]);

  const addNotification = useCallback(
    async (item: Omit<UserNotificationItem, 'id' | 'read'>) => {
      const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const title = (item.title.trim() || 'Care Update').slice(0, 160);
      const category = item.category.trim().slice(0, 48);
      const time = item.time.trim().slice(0, 64);
      const description = item.description.trim().slice(0, 400);
      const newNotif: UserNotificationItem = {
        id,
        title,
        category,
        time,
        description,
        read: false,
      };
      if (useFirestore && user) {
        await ensureUserProfile(user);
        const path = `users/${user.uid}/notifications/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'notifications', id), {
            ownerId: user.uid,
            title,
            category,
            time,
            description,
            read: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
        return;
      }
      setNotifications((prev) => [newNotif, ...prev]);
    },
    [useFirestore, user, ensureUserProfile]
  );

  const seedNotificationsToFirestoreIfMissing = useCallback(async () => {
    if (!useFirestore || !user) return;
    await ensureUserProfile(user);
    await Promise.all(
      notifications.map(async (item) => {
        const docId = sanitizeDocId(item.id);
        const path = `users/${user.uid}/notifications/${docId}`;
        const ref = doc(db, 'users', user.uid, 'notifications', docId);
        try {
          const snap = await getDoc(ref);
          if (!snap.exists()) {
            await setDoc(ref, {
              ownerId: user.uid,
              title: (item.title.trim() || 'Care Update').slice(0, 160),
              category: item.category.trim().slice(0, 48),
              time: item.time.trim().slice(0, 64),
              description: item.description.trim().slice(0, 400),
              read: Boolean(item.read),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      })
    );
  }, [useFirestore, user, ensureUserProfile, notifications]);

  const markNotificationRead = useCallback(
    async (id: string, readValue?: boolean) => {
      const target = notifications.find((n) => n.id === id);
      const nextRead = typeof readValue === 'boolean' ? readValue : !target?.read;
      if (useFirestore && user) {
        await seedNotificationsToFirestoreIfMissing();
        const docId = sanitizeDocId(id);
        const path = `users/${user.uid}/notifications/${docId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'notifications', docId), {
            read: nextRead,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
        return;
      }
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: nextRead } : n))
      );
    },
    [useFirestore, user, notifications, seedNotificationsToFirestoreIfMissing]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (useFirestore && user) {
      await seedNotificationsToFirestoreIfMissing();
      await Promise.all(
        notifications.map(async (n) => {
          const docId = sanitizeDocId(n.id);
          if (!n.read) {
            const path = `users/${user.uid}/notifications/${docId}`;
            try {
              await updateDoc(doc(db, 'users', user.uid, 'notifications', docId), {
                read: true,
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, path);
            }
          }
        })
      );
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [useFirestore, user, notifications, seedNotificationsToFirestoreIfMissing]);

  const saveAppointment = useCallback(
    async (apt: Omit<Appointment, 'id'>) => {
      const id = `apt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const payload: Record<string, unknown> = {
        title: (apt.title.trim() || 'Clinical Visit').slice(0, 160),
        date: apt.date.trim().slice(0, 32),
        time: apt.time.trim().slice(0, 32),
      };
      if (apt.hospitalName?.trim()) payload.hospitalName = apt.hospitalName.trim().slice(0, 160);
      if (apt.hospitalAddress?.trim()) payload.hospitalAddress = apt.hospitalAddress.trim().slice(0, 240);
      if (apt.hospitalPlaceId?.trim()) payload.hospitalPlaceId = apt.hospitalPlaceId.trim().slice(0, 160);
      if (apt.doctorName?.trim()) payload.doctorName = apt.doctorName.trim().slice(0, 120);
      if (apt.notes?.trim()) payload.notes = apt.notes.trim().slice(0, 500);

      if (useFirestore && user) {
        await ensureUserProfile(user);
        const path = `users/${user.uid}/appointments/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'appointments', id), {
            ownerId: user.uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        setAppointments((prev) => [...prev, { id, ...apt }]);
      }

      await addNotification({
        title: 'Appointment Scheduled',
        category: 'Visits',
        time: `${apt.date} · ${apt.time}`,
        description: apt.hospitalName
          ? `${apt.title} booked at ${apt.hospitalName}.`
          : `${apt.title} has been added to your schedule.`,
      });
    },
    [useFirestore, user, ensureUserProfile, addNotification]
  );

  const removeAppointment = useCallback(
    async (id: string) => {
      if (useFirestore && user) {
        const path = `users/${user.uid}/appointments/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'appointments', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
        return;
      }
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    },
    [useFirestore, user]
  );

  const saveHospitalBookmark = useCallback(
    async (place: HospitalPlace) => {
      const id = sanitizeDocId(`hosp_${place.placeId}`);
      const record: Record<string, unknown> = {
        placeId: place.placeId.slice(0, 160),
        name: (place.name.trim() || 'Medical Facility').slice(0, 160),
        address: (place.address || place.fullAddress || '').slice(0, 240),
        phone: (place.phone || '').slice(0, 48),
        facilityType: (place.facilityType || 'Hospital').slice(0, 80),
        googleMapsUri: (place.googleMapsUri || '').slice(0, 512),
        websiteUri: (place.websiteUri || '').slice(0, 512),
      };
      if (typeof place.rating === 'number' && Number.isFinite(place.rating)) {
        record.rating = place.rating;
      }

      if (useFirestore && user) {
        await ensureUserProfile(user);
        const path = `users/${user.uid}/hospitals/${id}`;
        const ref = doc(db, 'users', user.uid, 'hospitals', id);
        try {
          const existing = await getDoc(ref);
          if (existing.exists()) {
            await updateDoc(ref, { ...record, updatedAt: serverTimestamp() });
          } else {
            await setDoc(ref, {
              ownerId: user.uid,
              ...record,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
        return;
      }

      setSavedHospitals((prev) => {
        const nextItem: SavedHospital = {
          id,
          placeId: place.placeId,
          name: place.name,
          address: place.address || place.fullAddress || '',
          phone: place.phone || '',
          facilityType: place.facilityType || 'Hospital',
          googleMapsUri: place.googleMapsUri || '',
          websiteUri: place.websiteUri || '',
          rating: place.rating,
        };
        const exists = prev.some((h) => h.placeId === place.placeId);
        return exists
          ? prev.map((h) => (h.placeId === place.placeId ? nextItem : h))
          : [nextItem, ...prev];
      });
    },
    [useFirestore, user, ensureUserProfile]
  );

  const removeHospitalBookmark = useCallback(
    async (hospitalIdOrPlaceId: string) => {
      const matching = savedHospitals.find(
        (h) => h.id === hospitalIdOrPlaceId || h.placeId === hospitalIdOrPlaceId
      );
      const docId = matching ? matching.id : sanitizeDocId(`hosp_${hospitalIdOrPlaceId}`);

      if (useFirestore && user) {
        const path = `users/${user.uid}/hospitals/${docId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'hospitals', docId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
        return;
      }

      setSavedHospitals((prev) =>
        prev.filter((h) => h.id !== hospitalIdOrPlaceId && h.placeId !== hospitalIdOrPlaceId)
      );
    },
    [useFirestore, user, savedHospitals]
  );

  const isHospitalSaved = useCallback(
    (placeId: string) => savedHospitals.some((h) => h.placeId === placeId),
    [savedHospitals]
  );

  const seedDefaultPrescriptionsIfNeeded = useCallback(async () => {
    if (!useFirestore || !user) return;
    await ensureUserProfile(user);
    await Promise.all(
      prescriptions.map(async (item) => {
        const docId = sanitizeDocId(item.id);
        const path = `users/${user.uid}/prescriptions/${docId}`;
        const ref = doc(db, 'users', user.uid, 'prescriptions', docId);
        try {
          const snap = await getDoc(ref);
          if (!snap.exists()) {
            await setDoc(ref, {
              ownerId: user.uid,
              name: (item.name.trim() || 'Medication').slice(0, 120),
              dosage: item.dosage.slice(0, 64),
              schedule: item.schedule.slice(0, 160),
              prescriber: item.prescriber.slice(0, 120),
              pharmacyName: item.pharmacyName.slice(0, 160),
              date: item.date.slice(0, 32),
              refillsLeft: Math.max(0, Math.min(99, Math.floor(item.refillsLeft))),
              refillRequested: Boolean(item.refillRequested),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      })
    );
  }, [useFirestore, user, ensureUserProfile, prescriptions]);

  const addPrescription = useCallback(
    async (item: Omit<PrescriptionItem, 'id' | 'refillRequested'>) => {
      const id = `rx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cleanName = (item.name.trim() || 'Medication').slice(0, 120);
      const newRx: PrescriptionItem = {
        id,
        ...item,
        name: cleanName,
        refillRequested: false,
      };
      if (useFirestore && user) {
        await seedDefaultPrescriptionsIfNeeded();
        const path = `users/${user.uid}/prescriptions/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'prescriptions', id), {
            ownerId: user.uid,
            name: cleanName,
            dosage: item.dosage.slice(0, 64),
            schedule: item.schedule.slice(0, 160),
            prescriber: item.prescriber.slice(0, 120),
            pharmacyName: item.pharmacyName.slice(0, 160),
            date: item.date.slice(0, 32),
            refillsLeft: Math.max(0, Math.min(99, Math.floor(item.refillsLeft))),
            refillRequested: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
        return;
      }
      setPrescriptions((prev) => [newRx, ...prev]);
    },
    [useFirestore, user, seedDefaultPrescriptionsIfNeeded]
  );

  const togglePrescriptionRefill = useCallback(
    async (item: PrescriptionItem) => {
      const nextRequested = !item.refillRequested;
      if (useFirestore && user) {
        await seedDefaultPrescriptionsIfNeeded();
        const docId = sanitizeDocId(item.id);
        const path = `users/${user.uid}/prescriptions/${docId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'prescriptions', docId), {
            refillRequested: nextRequested,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        setPrescriptions((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, refillRequested: nextRequested } : p))
        );
      }

      if (nextRequested) {
        await addNotification({
          title: `Refill Requested: ${item.name}`,
          category: 'Prescriptions',
          time: 'Just now',
          description: `Sent refill request for ${item.name} ${item.dosage} to ${
            item.pharmacyName || 'your pharmacy'
          }.`,
        });
      }
    },
    [useFirestore, user, seedDefaultPrescriptionsIfNeeded, addNotification]
  );

  const updatePrescriptionPharmacy = useCallback(
    async (id: string, pharmacyName: string) => {
      const cleanName = pharmacyName.trim().slice(0, 160);
      if (useFirestore && user) {
        await seedDefaultPrescriptionsIfNeeded();
        const docId = sanitizeDocId(id);
        const path = `users/${user.uid}/prescriptions/${docId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'prescriptions', docId), {
            pharmacyName: cleanName,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
        return;
      }
      setPrescriptions((prev) =>
        prev.map((p) => (p.id === id ? { ...p, pharmacyName: cleanName } : p))
      );
    },
    [useFirestore, user, seedDefaultPrescriptionsIfNeeded]
  );

  const seedDefaultLabsIfNeeded = useCallback(async () => {
    if (!useFirestore || !user) return;
    await ensureUserProfile(user);
    await Promise.all(
      labResults.map(async (item) => {
        const docId = sanitizeDocId(item.id);
        const path = `users/${user.uid}/labResults/${docId}`;
        const ref = doc(db, 'users', user.uid, 'labResults', docId);
        try {
          const snap = await getDoc(ref);
          if (!snap.exists()) {
            await setDoc(ref, {
              ownerId: user.uid,
              test: (item.test.trim() || 'Diagnostic Report').slice(0, 160),
              result: (item.result.trim() || 'Reviewed').slice(0, 64),
              date: item.date.slice(0, 32),
              clinician: item.clinician.slice(0, 120),
              facilityName: item.facilityName.slice(0, 160),
              reference: item.reference.slice(0, 240),
              notes: item.notes.slice(0, 500),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      })
    );
  }, [useFirestore, user, ensureUserProfile, labResults]);

  const addLabResult = useCallback(
    async (item: Omit<LabResultItem, 'id'>) => {
      const id = `lab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cleanTest = (item.test.trim() || 'Diagnostic Report').slice(0, 160);
      const cleanResult = (item.result.trim() || 'Reviewed').slice(0, 64);
      const newLab: LabResultItem = {
        id,
        ...item,
        test: cleanTest,
        result: cleanResult,
      };
      if (useFirestore && user) {
        await seedDefaultLabsIfNeeded();
        const path = `users/${user.uid}/labResults/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'labResults', id), {
            ownerId: user.uid,
            test: cleanTest,
            result: cleanResult,
            date: item.date.slice(0, 32),
            clinician: item.clinician.slice(0, 120),
            facilityName: item.facilityName.slice(0, 160),
            reference: item.reference.slice(0, 240),
            notes: item.notes.slice(0, 500),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        setLabResults((prev) => [newLab, ...prev]);
      }

      await addNotification({
        title: `Lab Added: ${cleanTest}`,
        category: 'Diagnostics',
        time: item.date || 'Just now',
        description: `Result recorded as ${cleanResult}${
          item.facilityName ? ` at ${item.facilityName}` : ''
        }.`,
      });
    },
    [useFirestore, user, seedDefaultLabsIfNeeded, addNotification]
  );

  const saveInsurancePolicy = useCallback(
    async (policy: InsurancePolicyData) => {
      const clean: InsurancePolicyData = {
        provider: policy.provider.trim().slice(0, 120),
        planName: policy.planName.trim().slice(0, 120),
        policyNumber: policy.policyNumber.trim().slice(0, 64),
        groupNumber: policy.groupNumber.trim().slice(0, 64),
        validUntil: policy.validUntil.trim().slice(0, 32),
        memberName: policy.memberName.trim().slice(0, 120),
        preferredHospital: policy.preferredHospital.trim().slice(0, 160),
      };
      if (useFirestore && user) {
        await ensureUserProfile(user);
        const path = `users/${user.uid}/insurance/primary`;
        const ref = doc(db, 'users', user.uid, 'insurance', 'primary');
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, { ...clean, updatedAt: serverTimestamp() });
          } else {
            await setDoc(ref, {
              ownerId: user.uid,
              ...clean,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
        return;
      }
      setInsurance(clean);
    },
    [useFirestore, user, ensureUserProfile]
  );

  const buildPatientConsultContext = useCallback(() => {
    return {
      patientName: profile?.name || user?.displayName || 'Patient',
      height: profile?.height || '',
      weight: profile?.weight || '',
      gender: profile?.gender || '',
      smokes: Boolean(profile?.smokes),
      drinksAlcohol: Boolean(profile?.drinksAlcohol),
      allergies: intakeSummary?.allergies || 'None recorded',
      intakeMedications: intakeSummary?.medications || 'None recorded',
      dietType: intakeSummary?.dietType || '',
      exerciseFrequency: intakeSummary?.exerciseFrequency || '',
      activePrescriptions: prescriptions.map((p) => ({
        name: p.name,
        dosage: p.dosage,
        schedule: p.schedule,
        refillRequested: p.refillRequested,
      })),
      recentLabResults: labResults.slice(0, 5).map((l) => ({
        test: l.test,
        result: l.result,
        date: l.date,
        facilityName: l.facilityName,
      })),
      upcomingAppointments: appointments.slice(0, 5).map((a) => ({
        title: a.title,
        date: a.date,
        time: a.time,
        hospitalName: a.hospitalName,
      })),
      savedHospitals: savedHospitals.slice(0, 5).map((h) => ({
        name: h.name,
        address: h.address,
        phone: h.phone,
      })),
      insuranceProvider: insurance.provider,
      preferredHospital: insurance.preferredHospital,
    };
  }, [
    profile,
    user,
    intakeSummary,
    prescriptions,
    labResults,
    appointments,
    savedHospitals,
    insurance,
  ]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value: CareDataContextValue = {
    useFirestore,
    appointments,
    savedHospitals,
    prescriptions,
    labResults,
    insurance,
    notifications,
    profile,
    intakeSummary,
    unreadNotificationsCount,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    saveAppointment,
    removeAppointment,
    saveHospitalBookmark,
    removeHospitalBookmark,
    isHospitalSaved,
    addPrescription,
    togglePrescriptionRefill,
    updatePrescriptionPharmacy,
    addLabResult,
    saveInsurancePolicy,
    buildPatientConsultContext,
  };

  return <CareDataContext.Provider value={value}>{children}</CareDataContext.Provider>;
};

export function useCareData() {
  return useContext(CareDataContext);
}
