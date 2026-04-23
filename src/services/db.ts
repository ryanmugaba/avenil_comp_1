import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  serverTimestamp,
  doc,
  getDocFromServer,
  setDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ShiftSummary, BrandingConfig, NewsCache, Incident, ParticipantGoal, UserProfile, AppSettings, Participant, RosterEntry } from '../types';
import {
  buildComplianceSnapshot,
  buildSixMonthTrend,
  detectAnomalies,
  evaluateSetupChecklist,
  extractBglValues,
  toDate,
} from './logic';

// Recursively remove undefined values from an object
const sanitizeData = (data: any): any => {
  if (Array.isArray(data)) {
    return data.map(sanitizeData);
  }
  if (data !== null && typeof data === 'object' && !(data instanceof Date)) {
    return Object.fromEntries(
      Object.entries(data)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, sanitizeData(v)])
    );
  }
  return data;
};

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 11);
};

export const saveShift = async (workerUid: string, participantId: string, participantName: string, summary: ShiftSummary) => {
  try {
    const shiftData = sanitizeData({
      ...summary,
      workerUid,
      participantId,
      participantName,
      timestamp: serverTimestamp(),
    });
    
    // If there's an active shift ID, update it and mark as completed
    if (summary.id) {
      await setDoc(doc(db, 'shifts', summary.id), { ...shiftData, status: 'Completed', completedAt: new Date().toISOString() }, { merge: true });
      // Also clear active shift pointer
      await setDoc(doc(db, 'active_shifts', workerUid), { activeShiftId: null }, { merge: true });
      return summary.id;
    }

    const docRef = await addDoc(collection(db, 'shifts'), { ...shiftData, status: 'Completed', completedAt: new Date().toISOString() });
    return docRef.id;
  } catch (error) {
    console.error("Error saving shift: ", error);
    throw error;
  }
};

export const startActiveShift = async (
  workerUid: string,
  workerName: string,
  participantId: string,
  participantName: string,
  initialTasks: ShiftSummary['tasks'] = [],
  location?: any,
  selfie?: string
) => {
  try {
    const shiftData = sanitizeData({
      workerUid,
      workerName,
      participantId,
      participantName,
      date: new Date().toLocaleDateString(),
      startTime: new Date().toISOString(),
      status: 'Active',
      clockInLocation: location,
      clockInSelfie: selfie,
      timestamp: serverTimestamp(),
      tasks: initialTasks,
      prnLogs: [],
      meds: [],
      bgls: [],
      nutrition: { meals: [], fluids: 0 },
      personalCare: [],
      continence: [],
      behaviours: [],
      transfers: [],
      hourlyActivityLog: [],
      generalNotes: ''
    });

    const docRef = await addDoc(collection(db, 'shifts'), shiftData);
    await setDoc(doc(db, 'active_shifts', workerUid), { 
      activeShiftId: docRef.id,
      participantId 
    }, { merge: true });
    
    return { id: docRef.id, ...shiftData };
  } catch (error) {
    console.error("Error starting active shift: ", error);
    throw error;
  }
};

export const getActiveShift = async (workerUid: string) => {
  try {
    const activeRef = await getDocFromServer(doc(db, 'active_shifts', workerUid));
    if (!activeRef.exists() || !activeRef.data().activeShiftId) return null;

    const shiftSnap = await getDocFromServer(doc(db, 'shifts', activeRef.data().activeShiftId));
    if (shiftSnap.exists()) {
      return { id: shiftSnap.id, ...shiftSnap.data() } as any;
    }
    return null;
  } catch (error) {
    console.error("Error getting active shift: ", error);
    return null;
  }
};

export const updateActiveShift = async (shiftId: string, updates: Partial<ShiftSummary>) => {
  try {
    await setDoc(doc(db, 'shifts', shiftId), sanitizeData(updates), { merge: true });
  } catch (error) {
    console.error("Error updating active shift: ", error);
  }
};

export const getWorkerShifts = async (workerUid: string) => {
  try {
    const q = query(
      collection(db, 'shifts'), 
      where('workerUid', '==', workerUid),
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting shifts: ", error);
    throw error;
  }
};

export const getParticipants = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'participants'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as unknown as Participant);
  } catch (error) {
    console.error("Error getting participants: ", error);
    return [];
  }
};

export const saveParticipant = async (participant: Partial<Participant>) => {
  try {
    if (!participant.id) {
      const docRef = await addDoc(collection(db, 'participants'), sanitizeData({ ...participant, id: generateId() }));
      return docRef.id;
    }
    await setDoc(doc(db, 'participants', participant.id), sanitizeData(participant), { merge: true });
    return participant.id;
  } catch (error) {
    console.error("Error saving participant: ", error);
    throw error;
  }
};

export const allocateShift = async (entry: Partial<RosterEntry>) => {
  try {
    const docRef = await addDoc(collection(db, 'roster'), sanitizeData(entry));
    return docRef.id;
  } catch (error) {
    console.error("Error allocating shift: ", error);
    throw error;
  }
};

export const getStaffRole = async (email: string) => {
  try {
    const docSnap = await getDocFromServer(doc(db, 'staff', email));
    if (docSnap.exists()) {
      return docSnap.data().role;
    }
    // Bootstrap first user as Admin if no staff exists (simplified for demo)
    if (email === 'ryan.mugaba1@gmail.com') return 'Admin';
    return 'Support Worker';
  } catch (error) {
    console.error("Error getting role: ", error);
    return 'Support Worker';
  }
};

export const saveStaffMember = async (staff: any) => {
  try {
    await setDoc(doc(db, 'staff', staff.email), {
      ...staff,
      addedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving staff: ", error);
    throw error;
  }
};

export const getAllStaff = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'staff'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting staff: ", error);
    throw error;
  }
};

export const saveRosterEntry = async (entry: any) => {
  try {
    const docRef = await addDoc(collection(db, 'roster'), {
      ...entry,
      timestamp: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving roster: ", error);
    throw error;
  }
};

export const getRoster = async () => {
  try {
    const querySnapshot = await getDocs(query(collection(db, 'roster'), orderBy('date', 'asc')));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting roster: ", error);
    throw error;
  }
};

export const saveBranding = async (config: BrandingConfig) => {
  try {
    await setDoc(doc(db, 'settings', 'branding'), sanitizeData(config));
  } catch (error) {
    console.error("Error saving branding: ", error);
    throw error;
  }
};

export const getBranding = async (): Promise<BrandingConfig | null> => {
  try {
    const docSnap = await getDocFromServer(doc(db, 'settings', 'branding'));
    if (docSnap.exists()) {
      return docSnap.data() as BrandingConfig;
    }
    return null;
  } catch (error) {
    console.error("Error getting branding: ", error);
    return null;
  }
};

export const saveNewsCache = async (cache: NewsCache) => {
  try {
    await setDoc(doc(db, 'news_cache', 'latest'), sanitizeData(cache));
  } catch (error) {
    console.error("Error saving news cache: ", error);
    throw error;
  }
};

export const getNewsCache = async (): Promise<NewsCache | null> => {
  try {
    const docSnap = await getDocFromServer(doc(db, 'news_cache', 'latest'));
    if (docSnap.exists()) {
      return docSnap.data() as NewsCache;
    }
    return null;
  } catch (error) {
    console.error("Error getting news cache: ", error);
    return null;
  }
};

export const saveIncident = async (incident: Partial<Incident>) => {
  try {
    const docRef = await addDoc(collection(db, 'incidents'), sanitizeData({
      ...incident,
      reportedAt: new Date().toISOString()
    }));
    return docRef.id;
  } catch (error) {
    console.error("Error saving incident: ", error);
    throw error;
  }
};

export const getAllIncidents = async () => {
  try {
    const q = query(collection(db, 'incidents'), orderBy('reportedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Incident);
  } catch (error) {
    console.error("Error getting incidents: ", error);
    throw error;
  }
};

export const getProviderAnalytics = async () => {
  try {
    const [shiftsSnapshot, incidentsSnapshot] = await Promise.all([
      getDocs(collection(db, 'shifts')),
      getDocs(collection(db, 'incidents')),
    ]);

    const shifts = shiftsSnapshot.docs.map((snapshot) => snapshot.data() as any);
    const incidents = incidentsSnapshot.docs.map((snapshot) => snapshot.data() as any);
    if (shifts.length === 0) return null;

    const noteCompletion =
      (shifts.filter((shift) => shift.noteCompleted || (shift.generalNotes || '').trim().length >= 20).length /
        shifts.length) *
      100;
    const handoverCompletion =
      (shifts.filter((shift) => shift.handoverCompleted !== false).length / shifts.length) * 100;

    const medicationTasks = shifts.flatMap((shift) =>
      Array.isArray(shift.tasks) ? shift.tasks.filter((task: any) => task.type === 'medication') : []
    );
    const medAccuracy =
      medicationTasks.length > 0
        ? (medicationTasks.filter((task: any) => task.status === 'completed').length / medicationTasks.length) * 100
        : 100;

    const mealTasks = shifts.flatMap((shift) =>
      Array.isArray(shift.tasks) ? shift.tasks.filter((task: any) => task.type === 'meal') : []
    );
    const iddsiCompliance =
      mealTasks.length > 0
        ? (mealTasks.filter((task: any) => Boolean(task.mealScanPhoto || task.mealScanResult)).length /
            mealTasks.length) *
          100
        : 0;

    const resolvedIncidents = incidents.filter((incident) => incident.status === 'Resolved' && incident.resolvedAt);
    const incidentResolutionDays =
      resolvedIncidents.length > 0
        ? resolvedIncidents.reduce((acc, incident) => {
            const report = toDate(incident.reportedAt)?.getTime() || 0;
            const resolved = toDate(incident.resolvedAt)?.getTime() || report;
            return acc + Math.max(0, resolved - report);
          }, 0) /
          resolvedIncidents.length /
          (1000 * 60 * 60 * 24)
        : 0;

    const anomalies = detectAnomalies(shifts as any[]);
    const trend = buildSixMonthTrend(shifts as any[]);

    return {
      noteCompletion,
      handoverCompletion,
      medAccuracy,
      iddsiCompliance,
      incidentResolutionDays,
      trend,
      anomalies,
    };
  } catch (error) {
    console.error('Error getting analytics: ', error);
    return null;
  }
};

export const getParticipantGoalProgress = async (participantId: string, goals: ParticipantGoal[]) => {
  try {
    const q = query(
      collection(db, 'shifts'),
      where('participantId', '==', participantId),
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const shifts = querySnapshot.docs.map(doc => doc.data());

    return goals.map((goal) => {
      let currentProgress = 0;
      let trendValue = 0;

      if (goal.type === 'community') {
        const communityShifts = shifts.filter((shift: any) => {
          const notes = String(shift.generalNotes || '').toLowerCase();
          const tasks = Array.isArray(shift.tasks) ? shift.tasks : [];
          const taskMatch = tasks.some((task: any) =>
            String(task.name || '').toLowerCase().includes('community')
          );
          return (
            notes.includes('community') ||
            notes.includes('outing') ||
            notes.includes('walk') ||
            taskMatch
          );
        });

        currentProgress = (communityShifts.length / Math.max(goal.targetValue * 4, 1)) * 100;
        trendValue = communityShifts.length >= goal.targetValue ? 1 : 0;
      } else if (goal.type === 'meal_prep') {
        const prepShifts = shifts.filter((shift: any) => {
          const notes = String(shift.generalNotes || '').toLowerCase();
          const tasks = Array.isArray(shift.tasks) ? shift.tasks : [];
          const taskMatch = tasks.some((task: any) =>
            String(task.name || '').toLowerCase().includes('meal')
          );
          return (
            notes.includes('prepared') ||
            notes.includes('cooked') ||
            notes.includes('meal') ||
            taskMatch
          );
        });

        currentProgress = (prepShifts.length / Math.max(goal.targetValue * 4, 1)) * 100;
        trendValue = prepShifts.length >= Math.max(goal.targetValue / 2, 1) ? 1 : 0;
      } else if (goal.type === 'health') {
        const values = extractBglValues(shifts as any[]);
        if (values.length > 0) {
          const inRange = values.filter((value) => value >= 4 && value <= 7).length;
          const average = values.reduce((acc, value) => acc + value, 0) / values.length;
          currentProgress = (inRange / values.length) * 100;
          trendValue = average > 4 && average < 8 ? 1 : -1;
        }
      }

      return {
        ...goal,
        currentProgress: Math.min(100, Math.round(currentProgress)),
        trend: trendValue >= 1 ? 'improving' : trendValue <= -1 ? 'declining' : 'stable',
      };
    });
  } catch (error) {
    console.error("Error getting goal progress: ", error);
    return goals.map(g => ({ ...g, currentProgress: 0, trend: 'stable' }));
  }
};

export const getWorkerStats = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'shifts'));
    const shifts = querySnapshot.docs.map(doc => doc.data() as any);
    
    const stats: Record<string, { weekly: number, monthly: number, workerName: string }> = {};
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

    shifts.forEach(shift => {
      const workerId = shift.workerUid;
      const workerName = shift.workerName || 'Unknown';
      const start = toDate(shift.startTime);
      const end = toDate(shift.endTime);
      const loggedHours = Number(shift.totalHours || 0);
      const derivedHours =
        start && end ? Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60)) : loggedHours;
      const hours = Number.isFinite(derivedHours) ? derivedHours : 0;
      const shiftDate = toDate(shift.date) || end || start || toDate(shift.completedAt);

      if (!workerId || !shiftDate) return;

      if (!stats[workerId]) {
        stats[workerId] = { weekly: 0, monthly: 0, workerName };
      }

      if (shiftDate >= oneWeekAgo) {
        stats[workerId].weekly += hours;
      }
      if (shiftDate >= oneMonthAgo) {
        stats[workerId].monthly += hours;
      }
    });

    return Object.entries(stats).map(([id, data]) => ({
      workerId: id,
      ...data
    }));
  } catch (error) {
    console.error("Error getting worker stats: ", error);
    return [];
  }
};

export const getComplianceSnapshot = async (participants: Participant[], branding: BrandingConfig | null) => {
  try {
    const [shiftsSnapshot, incidentsSnapshot, staffSnapshot, rosterSnapshot] = await Promise.all([
      getDocs(collection(db, 'shifts')),
      getDocs(collection(db, 'incidents')),
      getDocs(collection(db, 'staff')),
      getDocs(collection(db, 'roster')),
    ]);

    const shifts = shiftsSnapshot.docs.map((snapshot) => snapshot.data());
    const incidents = incidentsSnapshot.docs.map((snapshot) => snapshot.data());
    const staff = staffSnapshot.docs.map((snapshot) => snapshot.data());
    const rosterCount = rosterSnapshot.docs.length;

    const snapshot = buildComplianceSnapshot(shifts as any[], incidents as any[], staff as any[], participants);
    const setup = evaluateSetupChecklist(participants, branding, staff.length, rosterCount);

    return { ...snapshot, setup };
  } catch (error) {
    console.error('Error generating compliance snapshot: ', error);
    return null;
  }
};

export const getSetupChecklistStatus = async (participants: Participant[], branding: BrandingConfig | null) => {
  try {
    const [staffSnapshot, rosterSnapshot] = await Promise.all([
      getDocs(collection(db, 'staff')),
      getDocs(collection(db, 'roster')),
    ]);

    return evaluateSetupChecklist(
      participants,
      branding,
      staffSnapshot.docs.length,
      rosterSnapshot.docs.length
    );
  } catch (error) {
    console.error('Error calculating setup checklist: ', error);
    return evaluateSetupChecklist(participants, branding, 0, 0);
  }
};

export const getAnomalySignals = async () => {
  try {
    const shiftsSnapshot = await getDocs(collection(db, 'shifts'));
    const shifts = shiftsSnapshot.docs.map((snapshot) => snapshot.data());
    return detectAnomalies(shifts as any[]);
  } catch (error) {
    console.error('Error calculating anomalies: ', error);
    return [];
  }
};

export const testConnection = async () => {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error.message?.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
    return false;
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const docSnap = await getDocFromServer(doc(db, 'users', uid));
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile: ", error);
    return null;
  }
};

export const saveUserProfile = async (profile: UserProfile) => {
  try {
    await setDoc(doc(db, 'users', profile.uid), sanitizeData(profile));
  } catch (error) {
    console.error("Error saving user profile: ", error);
    throw error;
  }
};

export const getAppSettings = async (uid: string): Promise<AppSettings | null> => {
  try {
    const docSnap = await getDocFromServer(doc(db, 'user_settings', uid));
    if (docSnap.exists()) {
      return docSnap.data() as AppSettings;
    }
    return null;
  } catch (error) {
    console.error("Error getting app settings: ", error);
    return null;
  }
};

export const saveAppSettings = async (uid: string, settings: AppSettings) => {
  try {
    await setDoc(doc(db, 'user_settings', uid), sanitizeData(settings));
  } catch (error) {
    console.error("Error saving app settings: ", error);
    throw error;
  }
};
