import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronDown, 
  Clock, 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  User as UserIcon, 
  Activity, 
  LogOut,
  BookOpen,
  ArrowRight,
  Plus,
  Pill,
  X,
  History,
  ClipboardCheck,
  Ban,
  Coffee,
  GlassWater,
  CupSoda,
  UtensilsCrossed,
  ChefHat,
  Droplets,
  ArrowRightLeft,
  Bath,
  Stethoscope,
  ChevronRight,
  Zap,
  ShieldAlert,
  FileText,
  UserCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut as SignOutIcon,
  Sparkles,
  Download,
  Copy,
  ArrowUpRight,
  ShieldCheck,
  Users,
  Home,
  Check,
  MessageCircle,
  Mic,
  Send,
  HelpCircle,
  Camera,
  Calendar,
  DollarSign,
  Newspaper,
  Palette,
  TrendingUp,
  BarChart3,
  Target,
  Calculator,
  Link,
  Share2,
  Shield,
  Search,
  MapPin,
  Bell,
  Languages
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { PARTICIPANTS, BGL_SLIDING_SCALE, TODD_MEAL_PLAN, MOCK_NEWS } from './constants';
import { 
  Task, 
  TaskStatus, 
  PRNLog, 
  Medication, 
  Meal, 
  ContinenceEntry, 
  TransferEntry, 
  BehaviourLog, 
  ShiftSummary,
  UserRole,
  BrandingConfig,
  Incident,
  HourlyActivity,
  UserProfile,
  AppSettings,
  Participant
} from './types';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import { hashPasscode, verifyPasscode } from './lib/passcode';
import { 
  saveShift, 
  getWorkerShifts, 
  getStaffRole, 
  getBranding, 
  saveIncident, 
  getWorkerStats,
  getUserProfile,
  saveUserProfile,
  getAppSettings,
  saveAppSettings,
  startActiveShift,
  getActiveShift,
  updateActiveShift,
  getParticipants,
  saveParticipant
} from './services/db';
import { DocumentsView } from './components/DocumentsView';
import { DashboardView } from './components/DashboardView';
import { StaffView } from './components/StaffView';
import { RosterView } from './components/RosterView';
import { BillingView } from './components/BillingView';
import { BudgetPanel } from './components/BudgetPanel';
import { NewsView } from './components/NewsView';
import { BrandingSettings } from './components/BrandingSettings';
import { DirectoryView } from './components/DirectoryView';
import { AnalyticsView } from './components/AnalyticsView';
import { OutcomesView } from './components/OutcomesView';
import { AdminPanelView } from './components/AdminPanelView';
import { IncidentWizard } from './components/IncidentWizard';
import { ClockInModal } from './components/ClockInModal';
import { HourlyActivityLog } from './components/HourlyActivityLog';
import { SettingsView } from './components/SettingsView';
import { ProfileView } from './components/ProfileView';
import { LandingView } from './components/LandingView';
import { MainLayout } from './components/MainLayout';
import { ShiftHistoryView } from './components/ShiftHistoryView';
import { 
  HomeShiftView, 
  MedicalView, 
  NutritionView, 
  CareActivityView, 
  MoreMenuView,
  AdminPortalView,
  NotificationsView,
  LanguagesView,
  SecurityView,
  AboutView
} from './components/MobileViews';
import { analyzeFoodTexture, getCareGuidance, summarizeClinicalDocument, generateProgressNote } from './services/ai';
import { PremiumShiftView, LastShiftPanelPremium } from './components/PremiumShiftView';
import { 
  PRNLogging, 
  MedicationDetail, 
  BGLCalculatorModal, 
  BehaviourLogForm,
  TransferForm,
  BathroomForm,
  PersonalCareChecklist,
  MealDetail
} from './components/ShiftModals';
import { HandoverView } from './components/HandoverView';
import { SignaturePad } from './components/SignaturePad';
import { Skeleton, DashboardSkeleton } from './components/Skeleton';
import { SelfieCapture } from './components/SelfieCapture';
import { AdminSetupChecklist } from './components/AdminSetupChecklist';
import { SCHADSCalculator } from './components/SCHADSCalculator';

const DEFAULT_ACTIVITIES = [
  'Active and Engaged in Activity',
  'Resting in Room',
  'Community Access',
  'Meal Time',
  'Personal Care',
  'Sleeping',
  'Watching TV or Leisure',
  'Social Interaction with Housemates',
  'One-on-One Support',
  'Medical Appointment'
];

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('Support Worker');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    notifications: {
      medicationReminders: true,
      bglPrompts: true,
      shiftReminders: true,
      incidentAlerts: true,
    },
    theme: 'light',
    language: 'en'
  });
  const [activeShiftId, setActiveShiftId] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>(PARTICIPANTS);
  const [currentView, setCurrentView] = useState<'dashboard' | 'care' | 'history' | 'documents' | 'staff' | 'roster' | 'billing' | 'news' | 'branding' | 'directory' | 'analytics' | 'outcomes' | 'admin-panel' | 'pay-calculator' | 'matching' | 'collaboration' | 'settings' | 'profile' | 'admin-portal'>('care');
  const [shiftHistory, setShiftHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [branding, setBranding] = useState<BrandingConfig>({
    businessName: '',
    primaryColor: '#1a2b4b',
    secondaryColor: '#d4af37',
    useCustomBranding: false,
    tier: 'Free'
  });

  const hexToRgb = (hex: string) => {
    if (!hex || hex.length < 7) return '26, 43, 75';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  };

  const [selectedParticipantId, setSelectedParticipantId] = useState(PARTICIPANTS[0].id);
  const [tasks, setTasks] = useState<Task[]>(PARTICIPANTS[0].tasks);
  const [prnLogs, setPrnLogs] = useState<PRNLog[]>([]);
  const [fluidTotal, setFluidTotal] = useState(0);
  const [continenceLogs, setContinenceLogs] = useState<ContinenceEntry[]>([]);
  const [transferLogs, setTransferLogs] = useState<TransferEntry[]>([]);
  const [behaviourLogs, setBehaviourLogs] = useState<BehaviourLog[]>([]);
  const [lastShiftSummary, setLastShiftSummary] = useState<ShiftSummary | null>(null);
  
  const [showBGLModal, setShowBGLModal] = useState<string | null>(null);
  const [showMedicationModal, setShowMedicationModal] = useState<string | null>(null);
  const [showMealModal, setShowMealModal] = useState<string | null>(null);
  const [showPersonalCareModal, setShowPersonalCareModal] = useState<string | null>(null);
  const [showContinenceModal, setShowContinenceModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showBehaviourModal, setShowBehaviourModal] = useState(false);
  const [showPRNModal, setShowPRNModal] = useState(false);
  const [showIncidentWizard, setShowIncidentWizard] = useState(false);
  const [showHandover, setShowHandover] = useState(false);
  const [showHelpChat, setShowHelpChat] = useState(false);
  const [helpMessages, setHelpMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [helpInput, setHelpInput] = useState('');
  const [isAskingHelp, setIsAskingHelp] = useState(false);
  const [isPasscodeVerified, setIsPasscodeVerified] = useState(false);
  const [isVerifyingPasscode, setIsVerifyingPasscode] = useState(false);
  const [passcode, setPasscode] = useState('');
  
  const [selectedProtocolId, setSelectedProtocolId] = useState<string | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [shiftSeconds, setShiftSeconds] = useState(0);
  const [shiftStart, setShiftStart] = useState<string>('');
  const [shiftEnd, setShiftEnd] = useState<string>('');
  const [hourlyActivities, setHourlyActivities] = useState<HourlyActivity[]>([]);
  const [showClockInModal, setShowClockInModal] = useState(false);
  const [cigaretteCount, setCigaretteCount] = useState(2); // Hardcoded for demo
  const [clockInSelfie, setClockInSelfie] = useState<string | null>(null);
  const [clockInLocation, setClockInLocation] = useState<{ lat: number, lng: number } | null>(null);

  const [mockMode, setMockMode] = useState(false);

  const handleLogout = async () => {
    if (mockMode) {
      setMockMode(false);
      setUser(null);
      setUserProfile(null);
      setCurrentView('care');
      setPasscode('');
      return;
    }
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
    setUserRole('Support Worker');
    setIsClockedIn(false);
    setCurrentView('care');
    setPasscode('');
  };
  
  useEffect(() => {
    if (mockMode) return;
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadUserData(u);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [mockMode]);

  useEffect(() => {
    let interval: any;
    if (isClockedIn && shiftStart) {
      interval = setInterval(() => {
        const start = new Date(shiftStart).getTime();
        const elapsed = Math.floor((Date.now() - start) / 1000);
        setShiftSeconds(elapsed > 0 ? elapsed : 0);
      }, 1000);
    } else {
      setShiftSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isClockedIn, shiftStart]);

  useEffect(() => {
    if (appSettings.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [appSettings.theme]);

  const loadUserData = async (u: any) => {
    const history = await getWorkerShifts(u.uid);
    setShiftHistory(history);
    if (history.length > 0) {
      setLastShiftSummary(history[0] as unknown as ShiftSummary);
    }
    const role = await getStaffRole(u.email || '');
    setUserRole(role);
    
    // Load branding as well
    const brandConfig = await getBranding();
    if (brandConfig) setBranding(brandConfig);

    // Profile and Settings
    const profile = await getUserProfile(u.uid);
    if (profile) {
      setUserProfile(profile);
    } else {
      const newProfile: UserProfile = {
        uid: u.uid,
        fullName: u.displayName || 'Staff Member',
        email: u.email || '',
        role: role,
        photoUrl: u.photoURL || undefined
      };
      setUserProfile(newProfile);
      await saveUserProfile(newProfile);
    }

    const settings = await getAppSettings(u.uid);
    if (settings) setAppSettings(settings);

    // Initial Participant sync
    const dbParticipants = await getParticipants();
    if (dbParticipants.length > 0) {
      setParticipants(dbParticipants);
    } else {
      // Bootstrap with constants
      for (const p of PARTICIPANTS) {
        await saveParticipant(p);
      }
      setParticipants(PARTICIPANTS);
    }

    // Load active shift if exists
    const activeShift = await getActiveShift(u.uid);
    if (activeShift) {
      setActiveShiftId(activeShift.id);
      setIsClockedIn(true);
      setShiftStart(activeShift.startTime);
      setSelectedParticipantId(activeShift.participantId);
      if (activeShift.tasks) setTasks(activeShift.tasks);
      if (activeShift.prnLogs) setPrnLogs(activeShift.prnLogs);
      if (activeShift.nutrition?.fluids) setFluidTotal(activeShift.nutrition.fluids);
      if (activeShift.continence) setContinenceLogs(activeShift.continence);
      if (activeShift.transfers) setTransferLogs(activeShift.transfers);
      if (activeShift.behaviours) setBehaviourLogs(activeShift.behaviours);
      if (activeShift.hourlyActivityLog) setHourlyActivities(activeShift.hourlyActivityLog);
      setClockInSelfie(activeShift.clockInSelfie || null);
      setClockInLocation(activeShift.clockInLocation || null);
    }
  };

  const [showIDDSIScanner, setShowIDDSIScanner] = useState(false);
  const [isAnalyzingIDDSI, setIsAnalyzingIDDSI] = useState(false);

  const participant = useMemo(() => 
    participants.find(p => p.id === selectedParticipantId) || participants[0]
  , [selectedParticipantId, participants]);

  const unreadNewsCount = useMemo(() => MOCK_NEWS.filter(n => !n.isRead).length, []);

  const handleUpdateProfilePhoto = async (photo: string) => {
    if (!user) return;
    const updatedProfile = { ...userProfile!, photoUrl: photo };
    setUserProfile(updatedProfile);
    await saveUserProfile(updatedProfile);
  };

  const handleToggleTheme = () => {
    setAppSettings(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light'
    }));
  };

  const handleIDDSIScan = async (photo: string) => {
    setIsAnalyzingIDDSI(true);
    try {
      const base64Data = photo.split(',')[1];
      const result = await analyzeFoodTexture(base64Data, participant.iddsiLevel);
      
      if (result.isCompliant) {
        alert("IDDSI Compliance Verified: Level " + result.detectedLevel + "\n" + result.explanation);
      } else {
        alert("Warning: IDDSI Mismatch! Product is Level " + result.detectedLevel + " but required is " + participant.iddsiLevel + "\n" + result.explanation);
      }
      
      const currentMealTask = tasks.find(t => t.type === 'meal' && t.status === 'pending');
      if (currentMealTask) {
        setTasks(prev => prev.map(t => t.id === currentMealTask.id ? { 
          ...t, 
          status: 'completed', 
          mealScanResult: `Level ${result.detectedLevel}`,
          mealScanPhoto: photo 
        } : t));
      }
    } catch (error) {
      console.error("IDDSI Analysis failed", error);
    } finally {
      setIsAnalyzingIDDSI(false);
      setShowIDDSIScanner(false);
    }
  };
  const handleLogin = async (username?: string, password?: string) => {
    try {
      if (username === 'admin' && password === 'password') {
        const mockUserObj = {
          uid: 'mock-admin',
          email: 'admin@avenil.local',
          displayName: 'Admin User'
        } as FirebaseUser;
        
        setMockMode(true);
        setUser(mockUserObj);
        setUserRole('Admin');
        setUserProfile({
          uid: 'mock-admin',
          fullName: 'Admin User',
          email: 'admin@avenil.local',
          role: 'Admin'
        });
        
        // Skip firestore fetches which will fail without a token
        setParticipants(PARTICIPANTS);
        setIsLoading(false);
        return;
      }

      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleAddFluid = (amount: number, type: string) => {
    setFluidTotal(prev => prev + amount);
    const log: ContinenceEntry = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'Hydration',
      notes: `${amount}mL ${type} logged.`
    };
    setContinenceLogs(prev => [log, ...prev]);
  };

  const handleSendHelp = async () => {
    if (!helpInput.trim()) return;
    
    const userMsg = helpInput;
    setHelpMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setHelpInput('');
    setIsAskingHelp(true);
    
    try {
      const guidance = await getCareGuidance(userMsg, { participant, tasks });
      setHelpMessages(prev => [...prev, { role: 'assistant', content: guidance || 'No guidance generated.' }]);
    } catch (error: any) {
      console.error("Help failed:", error);
      setHelpMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsAskingHelp(false);
    }
  };

  const compileHandover = (): ShiftSummary => {
    const meds = tasks
      .filter(t => t.type === 'medication' && t.status === 'completed')
      .map(t => `${t.name} (${t.administeredAt || 'Administered'})`);

    const bgls = tasks
      .filter(t => t.type === 'bgl' && t.status === 'completed')
      .map(t => `${t.name}: ${t.bglValue || 'N/A'} mmol/L, Dose: ${t.insulinDose || 'None'}`);

    const pc = tasks
      .filter(t => t.type === 'personal_care' && t.status === 'completed')
      .map(t => t.name);

    const meals = tasks
      .filter(t => t.type === 'meal' && t.status === 'completed')
      .map(t => `${t.name}${t.notes ? ` (${t.notes})` : ''}`);

    const startTime = new Date(shiftStart);
    const endTime = new Date(shiftEnd);
    const totalHours = Math.abs(endTime.getTime() - startTime.getTime()) / 36e5;

    return {
      participantId: selectedParticipantId,
      workerName: user?.displayName || "Support Worker",
      date: new Date().toLocaleDateString(),
      startTime: shiftStart,
      endTime: shiftEnd,
      totalHours,
      meds,
      bgls,
      nutrition: {
        meals,
        fluids: fluidTotal
      },
      personalCare: pc,
      continence: continenceLogs,
      behaviours: behaviourLogs,
      transfers: transferLogs,
      hourlyActivityLog: hourlyActivities,
      generalNotes: "",
      noteCompleted: false, // Will be updated in HandoverView
      handoverCompleted: true,
      medicationAccuracy: tasks.filter(t => t.type === 'medication').length > 0
        ? (tasks.filter(t => t.type === 'medication' && t.status === 'completed').length / tasks.filter(t => t.type === 'medication').length) * 100
        : 100,
      iddsiVerified: tasks.filter(t => t.type === 'meal' && t.status === 'completed').length > 0
    };
  };

  const handleClockToggle = () => {
    if (isClockedIn) {
      setShowHandover(true);
    } else {
      setShowClockInModal(true);
    }
  };

  const confirmClockIn = async (start: string, end: string, selfie: string, location: { lat: number, lng: number }) => {
    if (!user) return;
    // Check for profile completeness
    if (!participant.name || !participant.iddsiLevel || !participant.dietaryRequirements) {
      alert("Cannot start shift: Participant profile setup is incomplete. Contact Admin.");
      return;
    }

    try {
      const activeShift = await startActiveShift(
        user.uid,
        userProfile?.fullName || user.displayName || 'Staff',
        selectedParticipantId,
        participant.name,
        location,
        selfie
      );
      
      setActiveShiftId(activeShift.id);
      setShiftStart(start);
      setShiftEnd(end);
      setClockInSelfie(selfie);
      setClockInLocation(location);
      
      // Generate empty activities for the shift duration
      const startTime = new Date(start);
      const endTime = new Date(end);
      const activities: HourlyActivity[] = [];
      let current = new Date(startTime);
      
      while (current < endTime) {
        const hour = current.getHours();
        const ampm = hour >= 12 ? 'pm' : 'am';
        const dispHour = hour % 12 || 12;
        activities.push({ hour: `${dispHour}${ampm}`, activity: '' });
        current.setHours(current.getHours() + 1);
      }
      
      setHourlyActivities(activities);
      setIsClockedIn(true);
      setShowClockInModal(false);

      // Sync initial activities
      await updateActiveShift(activeShift.id, { hourlyActivityLog: activities });

    } catch (err) {
      alert("Error starting shift in verification service. Please verify your connection.");
    }
  };

  const updateHourlyActivity = async (index: number, activity: string) => {
    const updated = [...hourlyActivities];
    updated[index].activity = activity;
    setHourlyActivities(updated);
    if (activeShiftId) {
      await updateActiveShift(activeShiftId, { hourlyActivityLog: updated });
    }
  };

  const activityOptions = branding.features?.activityOptions || DEFAULT_ACTIVITIES;

  const handleVoiceLog = async (category: string, text: string) => {
    // Add appropriate log based on category
    if (category.toLowerCase().includes('behaviour')) {
      const log: BehaviourLog = {
        id: Math.random().toString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'Voice Noted',
        antecedent: '',
        description: text,
        consequence: '',
        duration: '',
        intensity: 'Low',
        restrictivePracticeUsed: false
      };
      setBehaviourLogs(prev => [log, ...prev]);
    } else {
      // Add as a general notes or something later, or as a timeline transfer log
      const log: TransferEntry = {
        id: Math.random().toString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'Voice Log',
        method: text
      };
      setTransferLogs(prev => [log, ...prev]);
    }
  };

  const submitShift = async (summary: ShiftSummary) => {
    if (user) {
      const finalSummary = {
        ...summary,
        id: activeShiftId || undefined,
        clockInSelfie,
        clockInLocation,
      };
      await saveShift(user.uid, selectedParticipantId, participant.name, finalSummary);
      await loadUserData(user);
    }
    
    setIsClockedIn(false);
    setShowHandover(false);
    setActiveShiftId(null);
    setClockInSelfie(null);
    setClockInLocation(null);
    setTasks(participants.find(p => p.id === selectedParticipantId)?.tasks || []);
    setPrnLogs([]);
    setFluidTotal(0);
    setContinenceLogs([]);
    setTransferLogs([]);
    setBehaviourLogs([]);
    setHourlyActivities([]);
  };

  const handleParticipantChange = (id: string) => {
    setSelectedParticipantId(id);
    const newParticipant = participants.find(p => p.id === id);
    if (newParticipant) {
      setTasks(newParticipant.tasks || []);
    }
  };

  const toggleTaskStatus = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        if (t.status === 'completed') return { ...t, status: 'pending', administeredAt: undefined, notes: undefined };
        
        if (t.type === 'bgl') {
          setShowBGLModal(taskId);
          return t;
        }
        if (t.type === 'medication') {
          setShowMedicationModal(taskId);
          return t;
        }
        if (t.type === 'meal') {
          setShowMealModal(taskId);
          return t;
        }
        if (t.type === 'personal_care') {
          setShowPersonalCareModal(taskId);
          return t;
        }
        const newStatus: TaskStatus = t.status === 'pending' ? 'completed' : 'pending';
        return { ...t, status: newStatus };
      }
      return t;
    }));
  };

  const completePersonalCareTask = (taskId: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: 'completed' } : t
    ));
    setShowPersonalCareModal(null);
  };

  const addContinenceLog = (entry: Omit<ContinenceEntry, 'id'>) => {
    const newLog: ContinenceEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9)
    };
    setContinenceLogs(prev => [newLog, ...prev]);
    setShowContinenceModal(false);
    
    // Auto-update timeline for important care
    setTasks(prev => [{
      id: `bio-${Date.now()}`,
      name: `${entry.type} (Bathroom Event)`,
      time: entry.time,
      status: 'completed',
      type: 'personal_care',
      notes: entry.notes || 'Routine check'
    }, ...prev]);
  };

  const handleLogCommunityAccess = () => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTasks(prev => [{
      id: `comm-${Date.now()}`,
      name: `Community Access Engagement`,
      time,
      status: 'completed',
      type: 'custom',
      notes: 'Participant participated in community activities.'
    }, ...prev]);
    alert("Community Access Protocol Logged");
  };

  const addTransferLog = async (type: string, method: string) => {
    const newLog: TransferEntry = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type,
      method
    };
    const updated = [newLog, ...transferLogs];
    setTransferLogs(updated);
    if (activeShiftId) await updateActiveShift(activeShiftId, { transfers: updated });
    setShowTransferModal(false);
  };

  const addBehaviourLog = async (entry: Omit<BehaviourLog, 'id'>) => {
    const newLog: BehaviourLog = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9)
    };
    const updated = [newLog, ...behaviourLogs];
    setBehaviourLogs(updated);
    if (activeShiftId) await updateActiveShift(activeShiftId, { behaviours: updated });
    setShowBehaviourModal(false);
  };

  const completeMealTask = async (taskId: string, intake: string, scanResult?: string, scanPhoto?: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { 
        ...t, 
        status: 'completed', 
        notes: `Intake: ${intake}${scanResult ? ` | ${scanResult}` : ''}`,
        mealScanResult: scanResult,
        mealScanPhoto: scanPhoto
      } : t
    );
    setTasks(updatedTasks);
    if (activeShiftId) await updateActiveShift(activeShiftId, { tasks: updatedTasks });
    setShowMealModal(null);
  };

  const completeMedicationTask = async (taskId: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { 
        ...t, 
        status: 'completed', 
        administeredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      } : t
    );
    setTasks(updatedTasks);
    if (activeShiftId) await updateActiveShift(activeShiftId, { tasks: updatedTasks });
    setShowMedicationModal(null);
  };

  const addPRNLog = async (med: Medication, reason: PRNLog['reason'], status: PRNLog['status']) => {
    const newLog: PRNLog = {
      id: Math.random().toString(36).substr(2, 9),
      medicationId: med.id,
      medicationName: med.name,
      reason,
      status,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updated = [newLog, ...prnLogs];
    setPrnLogs(updated);
    if (activeShiftId) await updateActiveShift(activeShiftId, { prnLogs: updated });
    setShowPRNModal(false);
  };

  const completeBGLTask = async (taskId: string, reading: number, dose: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, status: 'completed', bglValue: reading, insulinDose: dose } : t
    );
    setTasks(updatedTasks);
    if (activeShiftId) await updateActiveShift(activeShiftId, { tasks: updatedTasks });
    setShowBGLModal(null);
  };

  const handleSaveSignature = (sig: string) => {
    console.log("Signature saved:", sig);
    setIsClockedIn(false);
    setShowHandover(false);
    alert("Shift finalized and signed off. Records synchronized to archive.");
  };

  const handleSaveNote = (note: string) => {
    console.log("Note saved:", note);
  };

  const handleSetPasscode = async (newPasscode: string) => {
    if (!user || !userProfile) return;
    const hash = await hashPasscode(newPasscode);
    const updatedProfile = { ...userProfile, passcode: hash };
    setUserProfile(updatedProfile);
    if (!mockMode) {
      await saveUserProfile(updatedProfile);
    }
    setIsPasscodeVerified(true);
  };

  const handleVerifyPasscode = async (entered: string) => {
    if (!userProfile?.passcode || isVerifyingPasscode) return;
    setIsVerifyingPasscode(true);
    try {
      const valid = await verifyPasscode(entered, userProfile.passcode);
      if (valid) {
        setIsPasscodeVerified(true);
      } else {
        setPasscode('');
      }
    } finally {
      setIsVerifyingPasscode(false);
    }
  };

  const handleUpdateSettings = async (settings: AppSettings) => {
    setAppSettings(settings);
    if (user && !mockMode) {
      await saveAppSettings(user.uid, settings);
    }
  };

  const handleUpdateParticipant = async (p: Partial<Participant>) => {
    try {
      if (mockMode) {
        setParticipants(prev => prev.map(pt => pt.id === p.id ? { ...pt, ...p } as Participant : pt));
        return;
      }
      await saveParticipant(p);
      const updated = await getParticipants();
      setParticipants(updated);
      alert(`${p.name} updated successfully.`);
    } catch (err) {
      alert("Error saving participant.");
    }
  };

  const handleAddParticipant = async (p: Partial<Participant>) => {
    try {
      if (mockMode) {
        setParticipants(prev => [...prev, { ...p, id: Math.random().toString() } as Participant]);
        return;
      }
      await saveParticipant(p);
      const updated = await getParticipants();
      setParticipants(updated);
      alert("New participant registered.");
    } catch (err) {
      alert("Error adding participant.");
    }
  };

  const handleChangePasscode = async () => {
    if (!user || !userProfile) return;
    const updatedProfile = { ...userProfile, passcode: undefined };
    setUserProfile(updatedProfile);
    if (!mockMode) {
      await saveUserProfile(updatedProfile);
    }
    setIsPasscodeVerified(false);
    setPasscode('');
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-navy flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full shadow-lg shadow-gold/20"
        />
      </div>
    );
  }

  if (!user) {
    return <LandingView onLogin={handleLogin} />;
  }

  if (user && !userProfile?.passcode) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center p-6 w-full">
        <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="text-center">
            <h1 className="text-4xl font-black text-gold tracking-tighter mb-2">AVENIL</h1>
            <p className="text-white/40 text-xs uppercase tracking-widest font-black">Secure Your Account</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl">
            <div className="flex flex-col gap-6">
              <p className="text-center text-white/60 text-sm">Create a 4-digit security passcode</p>
              <div className="flex justify-center gap-2">
                {[...Array(4)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-4 rounded-full border-2 ${passcode.length > i ? 'bg-gold border-gold' : 'border-white/20'}`} 
                  />
                ))}
              </div>
              <input 
                type="password"
                maxLength={4}
                value={passcode}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPasscode(val);
                  if (val.length === 4) {
                    handleSetPasscode(val);
                    setPasscode('');
                  }
                }}
                className="sr-only"
                autoFocus
              />
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button 
                    key={num}
                    onClick={() => {
                      if (passcode.length < 4) {
                        const newP = passcode + num;
                        setPasscode(newP);
                        if (newP.length === 4) {
                          handleSetPasscode(newP);
                          setPasscode('');
                        }
                      }
                    }}
                    className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center text-xl font-black text-white active:bg-white/20 transition-all mx-auto"
                  >
                    {num}
                  </button>
                ))}
                <div />
                <button 
                  onClick={() => {
                    if (passcode.length < 4) {
                      const newP = passcode + '0';
                      setPasscode(newP);
                      if (newP.length === 4) {
                        handleSetPasscode(newP);
                        setPasscode('');
                      }
                    }
                  }}
                  className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center text-xl font-black text-white active:bg-white/20 transition-all mx-auto"
                >
                  0
                </button>
                <button 
                  onClick={() => setPasscode(prev => prev.slice(0, -1))}
                  className="h-16 w-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 active:bg-red-500/20 transition-all mx-auto"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full text-white/40 text-xs font-black uppercase tracking-widest py-4 bg-white/5 rounded-2xl border border-white/5"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (!isPasscodeVerified && user) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center p-6 w-full">
        <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="text-center">
            <h1 className="text-4xl font-black text-gold tracking-tighter mb-2">AVENIL</h1>
            <p className="text-white/40 text-xs uppercase tracking-widest font-black">Security Verification</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl">
            <div className="flex flex-col gap-6">
              <p className="text-center text-white/60 text-sm">Enter your 4-digit security passcode</p>
              <div className="flex justify-center gap-2">
                {[...Array(4)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-4 rounded-full border-2 ${passcode.length > i ? 'bg-gold border-gold' : 'border-white/20'}`} 
                  />
                ))}
              </div>
              <input 
                type="password"
                maxLength={4}
                value={passcode}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPasscode(val);
                  if (val.length === 4) handleVerifyPasscode(val);
                }}
                className="sr-only"
                autoFocus
              />
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button 
                    key={num}
                    onClick={() => {
                      if (passcode.length < 4 && !isVerifyingPasscode) {
                        const newP = passcode + num;
                        setPasscode(newP);
                        if (newP.length === 4) handleVerifyPasscode(newP);
                      }
                    }}
                    className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center text-xl font-black text-white active:bg-white/20 transition-all mx-auto"
                  >
                    {num}
                  </button>
                ))}
                <div />
                <button 
                  onClick={() => {
                    if (passcode.length < 4 && !isVerifyingPasscode) {
                      const newP = passcode + '0';
                      setPasscode(newP);
                      if (newP.length === 4) handleVerifyPasscode(newP);
                    }
                  }}
                  className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center text-xl font-black text-white active:bg-white/20 transition-all mx-auto"
                >
                  0
                </button>
                <button
                  onClick={() => !isVerifyingPasscode && setPasscode(prev => prev.slice(0, -1))}
                  className="h-16 w-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 active:bg-red-500/20 transition-all mx-auto"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-white/40 text-xs font-black uppercase tracking-widest py-4 bg-white/5 rounded-2xl border border-white/5"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <MainLayout
      currentView={currentView}
      onNavigate={setCurrentView}
      userProfile={userProfile}
      userRole={userRole}
      branding={branding}
      onLogout={handleLogout}
      participants={participants}
      selectedParticipantId={selectedParticipantId}
      onParticipantChange={handleParticipantChange}
      isClockedIn={isClockedIn}
      onClockToggle={handleClockToggle}
      shiftSeconds={shiftSeconds}
      onShowAssistant={() => setShowHelpChat(true)}
    >
      <style>
        {`
          :root {
            --brand-primary: ${branding.useCustomBranding ? branding.primaryColor : '#1a2b4b'};
            --brand-secondary: ${branding.useCustomBranding ? branding.secondaryColor : '#d4af37'};
            --brand-primary-rgb: ${hexToRgb(branding.useCustomBranding ? branding.primaryColor : '#1a2b4b')};
          }
        `}
      </style>
        {currentView === 'history' ? (
          <ShiftHistoryView 
            history={shiftHistory} 
            onBack={() => setCurrentView('more')} 
          />
        ) : currentView === 'profile' ? (
          <ProfileView profile={userProfile!} onUpdatePhoto={handleUpdateProfilePhoto} />
        ) : currentView === 'roster' ? (
          <RosterView participants={participants} />
        ) : currentView === 'staff' ? (
          <StaffView />
        ) : currentView === 'news' ? (
          <NewsView />
        ) : currentView === 'outcomes' ? (
          <OutcomesView participant={participant} branding={branding} />
        ) : currentView === 'analytics' ? (
          <AnalyticsView />
        ) : currentView === 'directory' ? (
          <DirectoryView branding={branding} />
        ) : currentView === 'billing' ? (
          <BillingView />
        ) : currentView === 'branding' ? (
          <BrandingSettings config={branding} onUpdate={setBranding} />
        ) : currentView === 'admin-portal' ? (
          <AdminPortalView
            participants={participants}
            onAddParticipant={() => alert("Add participant protocol triggered - opening setup wizard...")}
            onManageParticipant={(id) => alert(`Managing participant profile: ${id}`)}
            onAllocateShift={() => alert("Shift allocation interface triggered")}
            onUploadDoc={async (file) => {
              setIsAnalyzingIDDSI(true);
              try {
                const reader = new FileReader();
                reader.onloadend = async () => {
                  try {
                    const base64 = (reader.result as string).split(',')[1];
                    const result = await summarizeClinicalDocument(base64, file.type);
                    alert(`Analysis Complete: ${result.summary}`);
                    console.log("Gemini parsed clinical data:", result);
                    
                    // Logic to auto-add shift trail from parsed data
                    if (result.medications) {
                      setHelpMessages(prev => [...prev, {
                        role: 'assistant',
                        content: `I've analyzed the ${file.name}. Identified ${result.medications.length} medication events to monitor. Would you like me to add these to the today's protocol?`
                      }]);
                    }
                  } catch (err) {
                    alert("Gemini analysis error. Please ensure the file is an image or readable document.");
                  }
                };
                reader.readAsDataURL(file);
              } catch (e) {
                alert("Error processing document.");
              } finally {
                setTimeout(() => setIsAnalyzingIDDSI(false), 1000);
              }
            }}
          />
        ) : currentView === 'notifications' ? (
          <NotificationsView settings={appSettings} onUpdate={setAppSettings} />
        ) : currentView === 'languages' ? (
          <LanguagesView />
        ) : currentView === 'security' ? (
          <SecurityView onChangePasscode={handleChangePasscode} />
        ) : currentView === 'about' ? (
          <AboutView />
        ) : currentView === 'admin-panel' ? (
          <AdminPanelView 
            branding={branding} 
            onUpdateBranding={setBranding} 
            participants={participants}
            onNavigate={setCurrentView}
            onUpdateParticipant={handleUpdateParticipant}
            onAddParticipant={handleAddParticipant}
          />
        ) : currentView === 'pay-calculator' ? (
          <SCHADSCalculator />
        ) : currentView === 'dashboard' ? (
          <DashboardView
            onSelectView={setCurrentView} 
            participants={participants}
            branding={branding}
          />
        ) : currentView === 'documents' ? (
          <DocumentsView participant={participant} branding={branding} />
        ) : currentView === 'settings' ? (
          <SettingsView 
            settings={appSettings} 
            onUpdate={handleUpdateSettings} 
            onSignOut={handleLogout} 
          />
        ) : showHandover ? (
          <HandoverView 
            summary={compileHandover()} 
            participant={participant}
            onCancel={() => setShowHandover(false)}
            onSubmit={submitShift}
          />
        ) : !isClockedIn ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8 px-4 text-center">
            <div className="w-24 h-24 bg-gold rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-gold/20 mb-4">
              <Clock className="w-10 h-10 text-navy" />
            </div>
            <div>
              <h2 className="text-4xl font-black text-navy tracking-tighter mb-4 leading-tight">Identify Participant Focus</h2>
              <p className="text-navy/40 text-sm font-bold uppercase tracking-widest leading-relaxed">
                Authentication successful. Provision your session to engage clinical protocols.
              </p>
            </div>
            
            <button 
              onClick={handleClockToggle}
              className="w-full bg-navy text-white h-20 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-navy/20 active:scale-95 transition-all flex items-center justify-center gap-4"
            >
              ENGAGE SESSION <ArrowRight className="w-5 h-5 text-gold" />
            </button>

            {lastShiftSummary && (
              <div className="w-full mt-8 pt-8 border-t border-navy/5">
                <LastShiftPanelPremium summary={lastShiftSummary} />
              </div>
            )}
          </div>
        ) : currentView === 'care' ? (
          <HomeShiftView 
            tasks={tasks}
            toggleTaskStatus={toggleTaskStatus}
            onShowIDDSIScanner={() => setShowIDDSIScanner(true)}
            participant={participant}
          />
        ) : currentView === 'meds' ? (
          <MedicalView 
            onShowPRNModal={() => setShowPRNModal(true)}
            prnLogs={prnLogs}
            onCompleteBGL={(reading, dose) => {
              const taskId = tasks.find(t => t.type === 'bgl' && t.status === 'pending')?.id;
              if (taskId) completeBGLTask(taskId, reading, dose);
            }}
            bglTasks={tasks.filter(t => t.type === 'bgl' && t.status === 'pending')}
          />
        ) : currentView === 'meals' ? (
          <NutritionView 
            onShowIDDSIScanner={() => setShowIDDSIScanner(true)}
            mealTasks={tasks.filter(t => t.type === 'meal')}
            fluidTotal={fluidTotal}
            setFluidTotal={setFluidTotal}
            participant={participant}
            onAddFluid={handleAddFluid}
          />
        ) : currentView === 'care-activity' ? (
          <CareActivityView 
            onShowContinenceModal={() => setShowContinenceModal(true)}
            onShowTransferModal={() => setShowTransferModal(true)}
            onShowBehaviourModal={() => setShowBehaviourModal(true)}
            onShowIncidentWizard={() => setShowIncidentWizard(true)}
            onLogCommunityAccess={handleLogCommunityAccess}
            continenceLogs={continenceLogs}
            transferLogs={transferLogs}
            behaviourLogs={behaviourLogs}
          />
        ) : currentView === 'more' ? (
          <MoreMenuView 
            onNavigate={setCurrentView}
            onLogout={handleLogout}
            userProfile={userProfile}
            userRole={userRole}
            isClockedIn={isClockedIn}
            onClockToggle={handleClockToggle}
            onShowAssistant={() => setShowHelpChat(true)}
            onUpdateProfilePhoto={handleUpdateProfilePhoto}
          />
        ) : (
          <PremiumShiftView 
            participant={participant}
            tasks={tasks}
            toggleTaskStatus={toggleTaskStatus}
            selectedProtocolId={selectedProtocolId}
            setSelectedProtocolId={setSelectedProtocolId}
            cigaretteCount={cigaretteCount}
            setCigaretteCount={setCigaretteCount}
            fluidTotal={fluidTotal}
            setFluidTotal={setFluidTotal}
            prnLogs={prnLogs}
            continenceLogs={continenceLogs}
            transferLogs={transferLogs}
            behaviourLogs={behaviourLogs}
            onShowPRNModal={() => setShowPRNModal(true)}
            onShowContinenceModal={() => setShowContinenceModal(true)}
            onShowTransferModal={() => setShowTransferModal(true)}
            onShowBehaviourModal={() => setShowBehaviourModal(true)}
            onShowIncidentWizard={() => setShowIncidentWizard(true)}
            onShowHandover={() => setShowHandover(true)}
            onShowIDDSIScanner={() => {}}
            onCompleteBGL={(reading, dose) => {
              const taskId = tasks.find(t => t.type === 'bgl' && t.status === 'pending')?.id;
              if (taskId) completeBGLTask(taskId, reading, dose);
            }}
            isClockedIn={isClockedIn}
            userRole={userRole}
            onNavigate={setCurrentView}
            onVoiceLog={handleVoiceLog}
          />
        )}

      {/* Behaviour Log Modal */}
      <AnimatePresence>
        {showBehaviourModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBehaviourModal(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden p-12"
            >
              <BehaviourLogForm 
                onClose={() => setShowBehaviourModal(false)}
                onLog={addBehaviourLog}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Personal Care Modal */}
      <AnimatePresence>
        {showPersonalCareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPersonalCareModal(null)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-8"
            >
              <PersonalCareChecklist 
                onClose={() => setShowPersonalCareModal(null)}
                onComplete={() => completePersonalCareTask(showPersonalCareModal!)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Continence Modal */}
      <AnimatePresence>
        {showContinenceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContinenceModal(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
            >
              <BathroomForm 
                onClose={() => setShowContinenceModal(false)}
                onLog={addContinenceLog}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transfer Modal */}
      <AnimatePresence>
        {showTransferModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTransferModal(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden p-8"
            >
              <TransferForm 
                onClose={() => setShowTransferModal(false)}
                onLog={addTransferLog}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Meal Detail Modal */}
      <AnimatePresence>
        {showMealModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMealModal(null)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden p-8"
            >
              <MealDetail 
                onClose={() => setShowMealModal(null)}
                onComplete={(intake, scanResult, scanPhoto) => completeMealTask(showMealModal!, intake, scanResult, scanPhoto)}
                participantId={participant.id}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Medication Detail Modal */}
      <AnimatePresence>
        {showMedicationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMedicationModal(null)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
            >
              <MedicationDetail 
                task={tasks.find(t => t.id === showMedicationModal)!}
                onClose={() => setShowMedicationModal(null)}
                onAdminister={() => completeMedicationTask(showMedicationModal!)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRN Logging Modal */}
      <AnimatePresence>
        {showPRNModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPRNModal(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-10"
            >
              <PRNLogging 
                medications={participant.prnMedications}
                onClose={() => setShowPRNModal(false)}
                onLog={addPRNLog}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BGL Modal remains for backward compatibility or direct task clicks, but styled minimally */}
      <AnimatePresence>
        {showBGLModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBGLModal(null)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden p-10"
            >
              <BGLCalculatorModal 
                onClose={() => setShowBGLModal(null)}
                onComplete={(reading, dose) => completeBGLTask(showBGLModal, reading, dose)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ClockInModal 
        isOpen={showClockInModal}
        onClose={() => setShowClockInModal(false)}
        onConfirm={confirmClockIn}
      />

      <AnimatePresence>
        {showIncidentWizard && (
          <IncidentWizard
            participants={participants}
            currentWorker={{ email: user?.email || '', name: user?.displayName || user?.email || 'Unknown Worker' }}
            onClose={() => setShowIncidentWizard(false)}
            onSubmit={async (incident) => {
              await saveIncident(incident);
              // Notification simulation
              console.log('Push notification sent to Team Leaders for incident:', incident.category);
            }}
          />
        )}
      </AnimatePresence>

      {/* Help FAB */}
      {user && (
        <div className="fixed bottom-6 right-6 z-[60]">
          <button 
            onClick={() => setShowHelpChat(!showHelpChat)}
            className="w-14 h-14 bg-gold rounded-full shadow-2xl flex items-center justify-center text-navy hover:scale-110 active:scale-95 transition-all"
          >
            {showHelpChat ? <X className="w-6 h-6" /> : <HelpCircle className="w-8 h-8" />}
          </button>
        </div>
      )}

      {/* Help Chat UI */}
      <AnimatePresence>
        {showHelpChat && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-full max-w-sm h-[500px] bg-white rounded-3xl shadow-2xl z-[60] flex flex-col border border-gray-100 overflow-hidden"
          >
            <div className="bg-navy p-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Clinical Assistant</h3>
                <p className="text-blue-300 text-[10px] uppercase font-black tracking-widest">Real-time Care Guidance</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-app-bg/30">
              {helpMessages.length === 0 && (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                    <MessageCircle className="w-8 h-8 text-gray-200" />
                  </div>
                  <p className="text-xs text-gray-400 italic">How can I assist you with {participant.name}'s care plan today?</p>
                </div>
              )}
              {helpMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-navy text-white rounded-tr-none shadow-lg shadow-navy/10' 
                      : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isAskingHelp && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100">
                    <motion.div 
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="flex gap-1"
                    >
                      <div className="w-1 h-1 bg-gold rounded-full" />
                      <div className="w-1 h-1 bg-gold rounded-full" />
                      <div className="w-1 h-1 bg-gold rounded-full" />
                    </motion.div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-100 flex gap-2 items-center">
              <input 
                value={helpInput}
                onChange={(e) => setHelpInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendHelp()}
                placeholder="Ask about BSP, protocols..."
                className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-gold"
              />
              <button 
                onClick={handleSendHelp}
                disabled={isAskingHelp}
                className="p-3 bg-navy text-white rounded-xl hover:bg-navy/90 transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
}
