import { Participant, BGLScale, Protocol, Recipe, MealPlan, NewsItem, DirectoryProvider } from './types';

export const BGL_SLIDING_SCALE: BGLScale[] = [
  { min: 0, max: 3.9, dose: 'Emergency - Call Team Leader', label: 'Critical Low' },
  { min: 4, max: 6, dose: '14 units NovoRapid' },
  { min: 6.1, max: 10, dose: '16 units NovoRapid' },
  { min: 10.1, max: 15, dose: '16+2 units NovoRapid' },
  { min: 15.1, max: 20, dose: '16+4 units NovoRapid' },
  { min: 20.1, max: 100, dose: 'Call Team Leader', label: 'Critical High' },
];

export const COMMON_PROTOCOLS: Protocol[] = [
  { id: 'cig', name: 'Serving Cigarette', instructions: 'Staff must supervise entire duration. Maximum 4 per day. Ensure ash is disposed of safely.' },
  { id: 'meal', name: 'Preparing Meal', instructions: 'Check IDDSI level. Ensure texture is correct. Supervise during eating to prevent choking.' },
  { id: 'shower', name: 'Assisting Shower', instructions: 'Check water temperature (max 45°C). Use anti-slip mats. Provide privacy while maintaining safety.' },
  { id: 'community', name: 'Community Access', instructions: 'Ensure participant has ID and wallet. Plan route ahead. Use preferred transport method.' },
  { id: 'transfer-bed', name: 'Transfer Bed to Wheelchair', instructions: 'Use standing hoist with large sling. Two staff members required. Ensure brakes are on.' },
  { id: 'transfer-toilet', name: 'Transfer Wheelchair to Toilet', instructions: 'Use transfer board. Ensure wheelchair is parallel to toilet. Lock brakes.' },
  { id: 'toileting', name: 'Toileting', instructions: 'Assist with hygiene as per personal care plan. Check skin integrity.' },
  { id: 'meds', name: 'Administering Medication', instructions: 'Check 6 rights of medication. Signature required after administration.' },
];

export const MEAL_PLAN_RECIPES: Record<string, Recipe> = {
  'Curried Sausages': {
    ingredients: [
      '500g Beef Sausages',
      '1 Onion, diced',
      '2 Carrots, sliced',
      '1 cup Peas',
      '2 tbsp Curry powder',
      '1 tbsp Flour',
      '500ml Beef stock'
    ],
    instructions: [
      'Brown sausages in a large pan and remove.',
      'Sauté onion and carrot until softened.',
      'Stir in curry powder and flour, cook for 1 min.',
      'Gradually add stock, stirring until boiling.',
      'Add sausages and peas, simmer for 15 mins.'
    ],
    prepTime: '30 mins'
  },
  'Roast Beef and Vege\'s': {
    ingredients: [
      '1kg Roast beef',
      '1kg Potatoes, peeled/quartered',
      '500g Pumpkin, cubed',
      '1 bunch Broccoli',
      'Gravy mix'
    ],
    instructions: [
      'Preheat oven to 180°C.',
      'Season beef and place in roasting pan.',
      'Add potatoes and pumpkin with olive oil.',
      'Roast for 1 hour or until internal temp reaches 60°C.',
      'Steam broccoli and prepare gravy.'
    ],
    prepTime: '1 hour 20 mins'
  },
  'Spaghetti Bolognese': {
    ingredients: [
      '500g Beef mince',
      '1 Onion, diced',
      '2 Garlic cloves, minced',
      '400g Canned tomatoes',
      '2 tbsp Tomato paste',
      '300g Spaghetti',
      'Dried oregano'
    ],
    instructions: [
      'Sauté onion and garlic until fragrant.',
      'Add mince and brown thoroughly.',
      'Stir in tomatoes, paste, and oregano. Simmer for 20 mins.',
      'Boil spaghetti in salted water until al dente.',
      'Combine sauce and pasta.'
    ],
    prepTime: '25 mins'
  }
};

export const TODD_MEAL_PLAN: MealPlan = {
  'Monday': { id: 'm1', name: 'Curried Sausages', recipe: MEAL_PLAN_RECIPES['Curried Sausages'] },
  'Tuesday': { id: 'm2', name: 'Roast Beef and Vege\'s', recipe: MEAL_PLAN_RECIPES['Roast Beef and Vege\'s'] },
  'Wednesday': { id: 'm3', name: 'Spaghetti Bolognese', recipe: MEAL_PLAN_RECIPES['Spaghetti Bolognese'] }
};

export const PARTICIPANTS: Participant[] = [
  {
    id: 'todd',
    name: 'Todd Harris',
    goals: [
      { id: 'g1', description: 'Increase community participation to 3 outings per week', type: 'community', targetValue: 3 },
      { id: 'g2', description: 'Develop independent meal preparation skills', type: 'meal_prep', targetValue: 7 },
      { id: 'g3', description: 'Maintain stable blood glucose levels', type: 'health', targetValue: 100 }
    ],
    iddsiLevel: 'Level 7 (Regular)',
    dietaryRequirements: 'Diabetic diet, No nuts',
    protocols: COMMON_PROTOCOLS,
    prnMedications: [
      { id: 'p1', name: 'Paracetamol', dose: '500mg', route: 'oral', isPRN: true }
    ],
    budget: {
      categories: [
        { title: 'Core Supports', total: 45000, used: 12500, dailyBurnRate: 156.25, reviewDate: '2026-10-15' },
        { title: 'Capacity Building', total: 12000, used: 8400, dailyBurnRate: 95.50, reviewDate: '2026-10-15' },
        { title: 'Capital', total: 5000, used: 4800, dailyBurnRate: 12.00, reviewDate: '2026-10-15' }
      ]
    },
    tasks: [
      { id: 't1', name: 'BGL Check & Insulin', time: '08:00', status: 'pending', type: 'bgl' },
      { 
        id: 't2', 
        name: 'Morning Medications', 
        time: '08:15', 
        status: 'pending', 
        type: 'medication',
        medication: { id: 'm1', name: 'Metformin', dose: '500mg', route: 'oral', time: '08:15' }
      },
      { id: 't3', name: 'Breakfast - Level 4', time: '08:30', status: 'pending', type: 'meal' },
      { id: 't4', name: 'Personal Care / Shower', time: '09:30', status: 'pending', type: 'personal_care' },
      { 
        id: 't20', 
        name: 'Evening Medications', 
        time: '20:00', 
        status: 'pending', 
        type: 'medication',
        medication: { id: 'm1', name: 'Metformin', dose: '500mg', route: 'oral', time: '20:00' }
      },
      { id: 't5', name: 'Community Choice', time: '11:00', status: 'pending', type: 'custom' },
    ],
    bglScale: BGL_SLIDING_SCALE,
    mealPlan: TODD_MEAL_PLAN,
    isSetupComplete: true
  },
  {
    id: 'sarah',
    name: 'Sarah Mitchell',
    goals: [
      { id: 'sg1', description: 'Engage in volunteer work', type: 'community', targetValue: 2 },
      { id: 'sg2', description: 'Improve physical mobility through daily walks', type: 'health', targetValue: 7 }
    ],
    iddsiLevel: 'Level 7 (Regular)',
    dietaryRequirements: 'Gluten free',
    protocols: COMMON_PROTOCOLS,
    prnMedications: [],
    budget: {
      categories: [
        { title: 'Core Supports', total: 32000, used: 12000, dailyBurnRate: 110.00, reviewDate: '2026-11-20' },
        { title: 'Capacity Building', total: 8000, used: 2000, dailyBurnRate: 45.00, reviewDate: '2026-11-20' },
        { title: 'Capital', total: 2000, used: 0, dailyBurnRate: 0, reviewDate: '2026-11-20' }
      ]
    },
    tasks: [
      { id: 's1', name: 'Morning Walk', time: '09:00', status: 'pending', type: 'custom' },
      { id: 's2', name: 'Morning Tea', time: '10:30', status: 'pending', type: 'meal' },
      { id: 's3', name: 'Volunteer Prep', time: '11:30', status: 'pending', type: 'custom' },
    ]
  },
  {
    id: 'emily',
    name: 'Emily Zhang',
    goals: [
      { id: 'eg1', description: 'Learn basic keyboard skills', type: 'community', targetValue: 3 },
      { id: 'eg2', description: 'Increase choice and control over daily routine', type: 'meal_prep', targetValue: 5 }
    ],
    iddsiLevel: 'Level 5 (Minced & Moist)',
    dietaryRequirements: 'Lactose free',
    protocols: COMMON_PROTOCOLS,
    prnMedications: [],
    budget: {
      categories: [
        { title: 'Core Supports', total: 60000, used: 25000, dailyBurnRate: 210.00, reviewDate: '2026-08-30' },
        { title: 'Capacity Building', total: 15000, used: 12000, dailyBurnRate: 140.00, reviewDate: '2026-08-30' },
        { title: 'Capital', total: 10000, used: 2000, dailyBurnRate: 55.00, reviewDate: '2026-08-30' }
      ]
    },
    tasks: [
      { id: 'e1', name: 'Medication Administration', time: '08:30', status: 'pending', type: 'medication' },
      { id: 'e2', name: 'Keyboard Practice', time: '10:00', status: 'pending', type: 'custom' },
      { id: 'e3', name: 'Hydration Check', time: '11:00', status: 'pending', type: 'custom' },
    ]
  }
];

export interface PriceGuideItem {
  code: string;
  name: string;
  rate: number;
  category: string;
  dayType: 'Weekday' | 'Saturday' | 'Sunday' | 'Public Holiday' | 'Night';
  timeType: 'Daytime' | 'Evening' | 'Night';
}

export const NDIS_PRICE_LIST: PriceGuideItem[] = [
  { code: '01_011_0107_1_1', name: 'Assistance with Daily Life - Weekday Daytime', rate: 65.47, category: 'Core', dayType: 'Weekday', timeType: 'Daytime' },
  { code: '01_012_0107_1_1', name: 'Assistance with Daily Life - Weekday Evening', rate: 72.13, category: 'Core', dayType: 'Weekday', timeType: 'Evening' },
  { code: '01_010_0107_1_1', name: 'Assistance with Daily Life - Weekday Night', rate: 73.46, category: 'Core', dayType: 'Weekday', timeType: 'Night' },
  { code: '01_013_0107_1_1', name: 'Assistance with Daily Life - Saturday', rate: 92.12, category: 'Core', dayType: 'Saturday', timeType: 'Daytime' },
  { code: '01_014_0107_1_1', name: 'Assistance with Daily Life - Sunday', rate: 118.77, category: 'Core', dayType: 'Sunday', timeType: 'Daytime' },
  { code: '01_015_0107_1_1', name: 'Assistance with Daily Life - Public Holiday', rate: 145.42, category: 'Core', dayType: 'Public Holiday', timeType: 'Daytime' },
  
  { code: '01_020_0115_1_1', name: 'SIL - Weekday Daytime', rate: 65.47, category: 'SIL', dayType: 'Weekday', timeType: 'Daytime' },
  { code: '01_021_0115_1_1', name: 'SIL - Weekday Evening', rate: 72.13, category: 'SIL', dayType: 'Weekday', timeType: 'Evening' },
  { code: '01_022_0115_1_1', name: 'SIL - Saturday', rate: 92.12, category: 'SIL', dayType: 'Saturday', timeType: 'Daytime' },
  { code: '01_023_0115_1_1', name: 'SIL - Sunday', rate: 118.77, category: 'SIL', dayType: 'Sunday', timeType: 'Daytime' },
  { code: '01_024_0115_1_1', name: 'SIL - Public Holiday', rate: 145.42, category: 'SIL', dayType: 'Public Holiday', timeType: 'Daytime' },

  { code: '01_004_0107_1_1', name: 'High Intensity - Weekday Daytime', rate: 71.83, category: 'Core - High Intensity', dayType: 'Weekday', timeType: 'Daytime' },
  { code: '01_025_0107_1_1', name: 'High Intensity - Weekday Evening', rate: 79.14, category: 'Core - High Intensity', dayType: 'Weekday', timeType: 'Evening' },
  { code: '01_026_0107_1_1', name: 'High Intensity - Saturday', rate: 101.07, category: 'Core - High Intensity', dayType: 'Saturday', timeType: 'Daytime' },
  { code: '01_027_0107_1_1', name: 'High Intensity - Sunday', rate: 130.31, category: 'Core - High Intensity', dayType: 'Sunday', timeType: 'Daytime' },
  { code: '01_028_0107_1_1', name: 'High Intensity - Public Holiday', rate: 159.55, category: 'Core - High Intensity', dayType: 'Public Holiday', timeType: 'Daytime' },

  { code: '04_104_0125_6_1', name: 'Community Access - Weekday Daytime', rate: 65.47, category: 'Social', dayType: 'Weekday', timeType: 'Daytime' },
  { code: '04_103_0125_6_1', name: 'Community Access - Weekday Evening', rate: 72.13, category: 'Social', dayType: 'Weekday', timeType: 'Evening' },
  { code: '04_105_0125_6_1', name: 'Community Access - Saturday', rate: 92.12, category: 'Social', dayType: 'Saturday', timeType: 'Daytime' },
  { code: '04_106_0125_6_1', name: 'Community Access - Sunday', rate: 118.77, category: 'Social', dayType: 'Sunday', timeType: 'Daytime' }
];

export const MOCK_PROVIDERS: DirectoryProvider[] = [
  {
    id: 'p1',
    name: 'CarePlus Services',
    services: ['SIL', 'Community Access'],
    regions: ['Sydney West', 'Inner West'],
    registrationGroups: ['0107 Assistance with Daily Life', '0115 SIL'],
    email: 'referrals@careplus.com.au',
    phone: '1300 123 456',
    rating: 4.8
  },
  {
    id: 'p2',
    name: 'Harmony Allied Health',
    services: ['Allied Health'],
    regions: ['Sydney South', 'Central Coast'],
    registrationGroups: ['0128 Therapeutic Supports'],
    email: 'info@harmonyhealth.com.au',
    phone: '02 9876 5432',
    rating: 4.5
  },
  {
    id: 'p3',
    name: 'Precision Plan Management',
    services: ['Plan Management'],
    regions: ['All Regions'],
    registrationGroups: ['0127 Plan Management'],
    email: 'claims@precisionpm.com.au',
    phone: '1800 555 666',
    rating: 4.9
  },
  {
    id: 'p4',
    name: 'Nexus Support Coordination',
    services: ['Support Coordination'],
    regions: ['Sydney West', 'Sydney South'],
    registrationGroups: ['0131 Support Coordination'],
    email: 'sarah@nexussupport.com.au',
    phone: '0412 345 678',
    rating: 4.7
  },
  {
    id: 'p5',
    name: 'Coastal Care Group',
    services: ['SIL', 'Community Access'],
    regions: ['Central Coast'],
    registrationGroups: ['0107 Assistance with Daily Life'],
    email: 'hello@coastalcare.com.au',
    phone: '02 4321 0987',
    rating: 4.2
  },
  {
    id: 'p6',
    name: 'Active Days Community Support',
    services: ['Community Access'],
    regions: ['Inner West', 'Sydney South'],
    registrationGroups: ['0125 Participation in Community'],
    email: 'admin@activedays.com.au',
    phone: '02 9111 2222',
    rating: 4.4
  },
  {
    id: 'p7',
    name: 'Elite Allied Services',
    services: ['Allied Health'],
    regions: ['Sydney West'],
    registrationGroups: ['0128 Therapeutic Supports', '0118 Early Intervention'],
    email: 'contact@eliteallied.com.au',
    phone: '1300 ELITE 1',
    rating: 4.6
  },
  {
    id: 'p8',
    name: 'Bridge Support Solutions',
    services: ['SIL'],
    regions: ['Western Sydney', 'Blue Mountains'],
    registrationGroups: ['0115 SIL'],
    email: 'referrals@bridgesupport.com.au',
    phone: '02 4755 1111',
    rating: 4.3
  },
  {
    id: 'p9',
    name: 'Sydney Care Connect',
    services: ['Support Coordination', 'Plan Management'],
    regions: ['Sydney South', 'Inner West'],
    registrationGroups: ['0127 Plan Management', '0131 Support Coordination'],
    email: 'team@sydneycareconnect.com.au',
    phone: '02 8888 9999',
    rating: 4.8
  },
  {
    id: 'p10',
    name: 'Vibrant Life Disability Services',
    services: ['SIL', 'Community Access', 'Allied Health'],
    regions: ['Sydney West', 'Inner West', 'Sydney South'],
    registrationGroups: ['0107 Assistance with Daily Life', '0128 Therapeutic Supports'],
    email: 'intake@vibrantlife.com.au',
    phone: '1300 VIBE 123',
    rating: 4.5
  },
  {
    id: 'p11',
    name: 'Blue Sky Living',
    services: ['SIL'],
    regions: ['Central Coast', 'Newcastle'],
    registrationGroups: ['0115 SIL'],
    email: 'admin@blueskyliving.com.au',
    phone: '02 4912 3456',
    rating: 4.1
  },
  {
    id: 'p12',
    name: 'Compass Health Partners',
    services: ['Allied Health', 'Support Coordination'],
    regions: ['All Regions'],
    registrationGroups: ['0128 Therapeutic Supports', '0131 Support Coordination'],
    email: 'referrals@compasshealth.com.au',
    phone: '1300 777 888',
    rating: 4.9
  },
  {
    id: 'p13',
    name: 'Local Care Network',
    services: ['Community Access'],
    regions: ['Sydney West'],
    registrationGroups: ['0125 Participation in Community'],
    email: 'local@carenetwork.com.au',
    phone: '02 8765 4321',
    rating: 4.0
  },
  {
    id: 'p14',
    name: 'Peak Performance Plan Management',
    services: ['Plan Management'],
    regions: ['Sydney South', 'Central Coast'],
    registrationGroups: ['0127 Plan Management'],
    email: 'hello@peakpm.com.au',
    phone: '1800 PEAK PM',
    rating: 4.7
  },
  {
    id: 'p15',
    name: 'Infinite Possibilities Care',
    services: ['SIL', 'Community Access'],
    regions: ['Sydney West', 'Inner West'],
    registrationGroups: ['0107 Assistance with Daily Life'],
    email: 'referrals@infinitecare.com.au',
    phone: '1300 001 002',
    rating: 4.6
  }
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    headline: 'SIL Provider Registration Deadline Extended to 1 September 2026',
    date: '20 April 2026',
    source: 'NDIA',
    summary: 'The NDIA has announced a 6-month extension for Supported Independent Living (SIL) providers to finalise their new registration requirements under the 2025 reforms.',
    businessImpact: 'Providers now have additional time to audit their internal processes and ensure compliance with the new quality and safeguard standards without risking their registration status.',
    isRead: false
  },
  {
    id: 'n2',
    headline: 'Annual Price Guide Update: Key Changes for 2026-27',
    date: '18 April 2026',
    source: 'NDIA',
    summary: 'The upcoming financial year see a 3.2% indexation on core support line items and new complexity loadings for participants with high-intensity needs.',
    businessImpact: 'Update your billing systems before July 1 to capture the new rates. Review service agreements for participants on high-intensity protocols to ensure the correct loading is applied.',
    isRead: false
  },
  {
    id: 'n3',
    headline: 'New Incident Reporting Requirements Effective July 2026',
    date: '15 April 2026',
    source: 'NDIS Commission',
    summary: 'The NDIS Quality and Safeguards Commission is introducing mandatory 4-hour preliminary reporting for high-risk incidents, down from the previous 24-hour window.',
    businessImpact: 'Internal reporting workflows must be accelerated. Staff training is required to ensure immediate top-level notification when restrictive practices are used or incidents occur.',
    isRead: true
  },
  {
    id: 'n4',
    headline: 'NDIS Commission Releases Updated Worker Screening Guidelines',
    date: '12 April 2026',
    source: 'NDIS Commission',
    summary: 'New guidelines clarify the requirement for continuous monitoring of worker status and the immediate suspension of field access if checks expire.',
    businessImpact: 'Automated tracking of screening dates is now a clinical necessity. Use the Avenil Staff Management tool to audit your team status weekly.',
    isRead: false
  },
  {
    id: 'n5',
    headline: 'Federal Government Pledges $2B for NDIS Digital Security',
    date: '10 April 2026',
    source: 'Federal Government',
    summary: 'A new funding package aims to protect participant data through enhanced cybersecurity grants for providers and a unified secure login system.',
    businessImpact: 'Keep an eye out for grant application windows in mid-2026. This may provide funding to upgrade your internal IT infrastructure and digital care records.',
    isRead: true
  },
  {
    id: 'n6',
    headline: 'Industry Survey: Support Worker Shortfall Reaches 15%',
    date: '08 April 2026',
    source: 'Industry',
    summary: 'A national provider survey shows a significant gap in available staff for regional areas, prompting calls for better rural incentives.',
    businessImpact: 'Providers in regional hubs should consider upskilling current staff or offering retention bonuses. Workforce planning is critical for service continuity.',
    isRead: true
  },
  {
    id: 'n7',
    headline: 'Updated Mealtime Management Standards for IDDSI 7',
    date: '05 April 2026',
    source: 'NDIA',
    summary: 'Clarification on the documentation required for Level 7 (Regular) diets to ensure texture transition risks are managed and verified.',
    businessImpact: 'Ensure all participants on Level 7 have a signed verification photo of their typical meal setup in their digital record to meet audit standards.',
    isRead: false
  },
  {
    id: 'n8',
    headline: 'NDIA Pilots New AI-Assisted Plan Reviews',
    date: '02 April 2026',
    source: 'NDIA',
    summary: 'A small-scale test uses AI to analyse provider progress reports and correlate them with budget utilization for faster plan approvals.',
    businessImpact: 'High-quality, data-driven progress notes (like those generated in Avenil) will likely lead to faster funding outcomes as the NDIA automates reviews.',
    isRead: true
  },
  {
    id: 'n9',
    headline: 'Restrictive Practice Authorisation Hub Launched',
    date: '30 March 2026',
    source: 'NDIS Commission',
    summary: 'A new digital portal for submitting Behaviour Support Plans and requesting urgent authorisation for restrictive practices is now live.',
    businessImpact: 'Replace manual paper-based submissions with the digital hub to reduce approval wait times for critical behaviour interventions.',
    isRead: true
  },
  {
    id: 'n10',
    headline: 'NDIS Provider Conference 2026: Early Bird Registration',
    date: '28 March 2026',
    source: 'Industry',
    summary: 'The national conference in Melbourne will focus on "Sustainable Growth in a Regulated Market" with workshops on technology adoption.',
    businessImpact: 'Excellent opportunity for networking and staying ahead of policy changes. Consider sending Team Leaders for the tech-integration workshops.',
    isRead: true
  }
];
