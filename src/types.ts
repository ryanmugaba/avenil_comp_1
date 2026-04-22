export type UserRole = 'Support Worker' | 'Team Leader' | 'Admin';
export type SubscriptionTier = 'Free' | 'Pro' | 'Provider' | 'Enterprise';

export interface HourlyActivity {
  hour: string;
  activity: string;
}

export interface FeatureSettings {
  payCalculator: boolean;
  providerDirectory: boolean;
  participantMatching: boolean;
  multiProviderCollaboration: boolean;
  benchmarkingAnalytics: boolean;
  activityOptions?: string[];
}

export interface BrandingConfig {
  businessName: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  useCustomBranding: boolean;
  tier: SubscriptionTier;
  features?: FeatureSettings;
}

export interface StaffMember {
  id: string; // email
  name: string;
  email: string;
  role: UserRole;
  addedAt: string;
}

export interface RosterEntry {
  id: string;
  workerEmail: string;
  workerName: string;
  participantId: string;
  participantName: string;
  date: string; // YYYY-MM-DD
  shiftType: 'Morning' | 'Afternoon' | 'Night' | '24hr';
}

export type TaskType = 'medication' | 'bgl' | 'meal' | 'personal_care' | 'custom';
export type TaskStatus = 'pending' | 'completed' | 'skipped' | 'declined';

export interface Medication {
  id: string;
  name: string;
  dose: string;
  route: 'oral' | 'subcutaneous' | 'topical' | 'other';
  time?: string;
  isPRN?: boolean;
}

export interface Task {
  id: string;
  name: string;
  time: string;
  status: TaskStatus;
  type: TaskType;
  notes?: string;
  bglValue?: number;
  insulinDose?: string;
  medication?: Medication;
  administeredAt?: string;
  mealScanResult?: string;
  mealScanPhoto?: string;
}

export interface Recipe {
  ingredients: string[];
  instructions: string[];
  prepTime: string;
}

export interface Meal {
  id: string;
  name: string;
  recipe?: Recipe;
}

export interface MealPlan {
  [day: string]: Meal;
}

export interface PRNLog {
  id: string;
  medicationId: string;
  medicationName: string;
  reason: 'pain' | 'anxiety' | 'nausea' | 'sleep' | 'other';
  status: 'administered' | 'declined';
  timestamp: string;
}

export type ShiftLog = PRNLog; // Alias for PremiumShiftView compatibility

export type PersonalCareItemStatus = 'completed' | 'declined' | 'na';
export type AssistanceLevel = 'independent' | 'supervised' | 'verbal' | 'physical';

export interface PersonalCareEntry {
  item: string;
  status: PersonalCareItemStatus;
  assistance: AssistanceLevel;
}

export interface ContinenceEntry {
  id: string;
  time: string;
  type: 'Urine' | 'Bowel Movement' | 'Both' | 'Continent' | 'Incontinent' | 'Hydration';
  notes?: string;
}

export type ContinenceLog = ContinenceEntry;

export interface TransferEntry {
  id: string;
  time: string;
  type: string;
  method: string;
}

export type TransferLog = TransferEntry;

export interface BehaviourLog {
  id: string;
  time: string;
  type: string;
  antecedent: string;
  description: string;
  consequence: string;
  duration: string;
  intensity: 'Low' | 'Medium' | 'High';
  restrictivePracticeUsed: boolean;
}

export interface ShiftSummary {
  id?: string;
  workerUid?: string;
  workerName: string;
  participantId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  tasks?: Task[];
  prnLogs?: PRNLog[];
  meds: string[];
  bgls: string[];
  nutrition: {
    meals: string[];
    fluids: number;
  };
  personalCare: string[];
  continence: ContinenceEntry[];
  behaviours: BehaviourLog[];
  transfers: TransferEntry[];
  hourlyActivityLog: HourlyActivity[];
  clockInSelfie?: string;
  clockOutSelfie?: string;
  clockInLocation?: { lat: number; lng: number; address?: string };
  clockOutLocation?: { lat: number; lng: number; address?: string };
  generalNotes: string;
  noteCompleted?: boolean;
  handoverCompleted?: boolean;
  medicationAccuracy?: number;
  iddsiVerified?: boolean;
  status?: 'active' | 'completed';
  timestamp?: any;
}

export type IncidentCategory = 
  | 'Fall' 
  | 'Injury' 
  | 'Medication Error' 
  | 'Behavioural Incident' 
  | 'Restrictive Practice Used' 
  | 'Property Damage' 
  | 'Abuse or Neglect Allegation' 
  | 'Missing Person' 
  | 'Medical Emergency' 
  | 'Other';

export interface Incident {
  id: string;
  category: IncidentCategory;
  isReportable: boolean;
  date: string;
  time: string;
  participantId: string;
  participantName: string;
  staffInvolved: string[];
  description: string;
  immediateActions: string;
  injuries?: string;
  witnesses?: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  reportedAt: string;
  reportedBy: string; // worker email
  resolvedAt?: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  signatureUrl?: string;
  signerName?: string;
  signedAt?: string;
}

export interface Protocol {
  id: string;
  name: string;
  instructions: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  date: string;
  source: 'NDIA' | 'NDIS Commission' | 'Federal Government' | 'Industry' | string;
  summary: string;
  businessImpact: string;
  isRead: boolean;
}

export interface AINewsItem {
  headline: string;
  date: string;
  source: string;
  summary: string;
  impact: string;
}

export interface NewsCache {
  items: AINewsItem[];
  updatedAt: string;
}

export interface DirectoryProvider {
  id: string;
  name: string;
  services: string[];
  regions: string[];
  registrationGroups: string[];
  email: string;
  phone: string;
  rating: number;
}

export interface BGLScale {
  min: number;
  max: number;
  dose: string;
  label?: string;
}

export interface BudgetCategory {
  title: 'Core Supports' | 'Capacity Building' | 'Capital';
  total: number;
  used: number;
  dailyBurnRate: number;
  reviewDate: string;
}

export interface ParticipantBudget {
  categories: BudgetCategory[];
}

export interface ParticipantGoal {
  id: string;
  description: string;
  type: 'community' | 'meal_prep' | 'health';
  targetValue: number;
}

export interface SetupChecklist {
  participantProfiles: boolean;
  medicationSchedules: boolean;
  bglSlidingScale: boolean;
  mealPlans: boolean;
  careProtocols: boolean;
  hourlyActivityOptions: boolean;
  staffRoster: boolean;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  photoUrl?: string;
  screeningCheckNumber?: string;
  screeningCheckExpiry?: string;
  qualifications?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  passcode?: string;
}

export interface AppSettings {
  notifications: {
    medicationReminders: boolean;
    bglPrompts: boolean;
    shiftReminders: boolean;
    incidentAlerts: boolean;
  };
  theme: 'light' | 'dark';
  language: string;
}

export interface Participant {
  id: string;
  name: string;
  goals: ParticipantGoal[];
  iddsiLevel: string;
  dietaryRequirements: string;
  protocols: Protocol[];
  tasks: Task[];
  prnMedications: Medication[];
  budget?: ParticipantBudget;
  bglScale?: BGLScale[];
  mealPlan?: MealPlan;
  isSetupComplete?: boolean;
}
