import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCheck, 
  FileText, 
  ClipboardCheck, 
  ShieldAlert, 
  Pill, 
  UtensilsCrossed, 
  ArrowRightLeft, 
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  X
} from 'lucide-react';

interface ComplianceMetric {
  id: string;
  title: string;
  icon: any;
  value: string | number;
  status: 'green' | 'amber' | 'red';
  description: string;
  actionRequired?: string;
  details: { label: string; value: string | number }[];
}

const METRICS: ComplianceMetric[] = [
  {
    id: 'worker-screening',
    title: 'Worker Screening Checks',
    icon: UserCheck,
    value: '92%',
    status: 'green',
    description: '34 valid, 3 expiring within 30 days',
    details: [
      { label: 'Total Active Workers', value: 37 },
      { label: 'Valid Clearances', value: 34 },
      { label: 'Expiring (30d)', value: 3 },
      { label: 'Last Audit Date', value: '2026-04-15' }
    ]
  },
  {
    id: 'progress-notes',
    title: 'Progress Notes Compliance',
    icon: FileText,
    value: '88%',
    status: 'green',
    description: 'Shifts with audit-ready notes (last 30d)',
    details: [
      { label: 'Total Shifts', value: 240 },
      { label: 'Completed Notes', value: 211 },
      { label: 'Missing/Incomplete', value: 29 }
    ]
  },
  {
    id: 'service-agreements',
    title: 'Service Agreements',
    icon: ClipboardCheck,
    value: '75%',
    status: 'amber',
    description: '9/12 participants have signed agreements',
    details: [
      { label: 'Active Participants', value: 12 },
      { label: 'Signed Agreements', value: 9 },
      { label: 'Pending Signature', value: 3 },
      { label: 'Draft Mode', value: 0 }
    ]
  },
  {
    id: 'incident-reports',
    title: 'Incident Reports',
    icon: ShieldAlert,
    value: '2 Open',
    status: 'red',
    description: 'Action required on critical incidents',
    actionRequired: 'Complete root cause analysis and sign-off for Incident #442 and #445.',
    details: [
      { label: 'Open Incidents', value: 2 },
      { label: 'Resolved (Last 30d)', value: 8 },
      { label: 'Average Response Time', value: '4.2 hrs' }
    ]
  },
  {
    id: 'medication-logs',
    title: 'Medication Logs',
    icon: Pill,
    value: '99.2%',
    status: 'green',
    description: 'Confirmed administration rate',
    details: [
      { label: 'Scheduled Doses', value: 1450 },
      { label: 'Administered', value: 1438 },
      { label: 'Declined/Missed', value: 12 }
    ]
  },
  {
    id: 'iddsi-compliance',
    title: 'IDDSI Compliance',
    icon: UtensilsCrossed,
    value: '45%',
    status: 'red',
    description: 'Low rate of texture verification photos',
    actionRequired: 'Ensure all food-handling staff are capturing IDDSI verification photos for every meal.',
    details: [
      { label: 'Meals Served', value: 420 },
      { label: 'Verified with Photo', value: 189 },
      { label: 'Missed Photos', value: 231 }
    ]
  },
  {
    id: 'shift-handovers',
    title: 'Shift Handovers',
    icon: ArrowRightLeft,
    value: '94%',
    status: 'green',
    description: 'Handovers completed at shift end',
    details: [
      { label: 'Total Shifts', value: 240 },
      { label: 'Digital Handovers', value: 226 },
      { label: 'Oral Only/Incomplete', value: 14 }
    ]
  }
];

import { getAllIncidents, getWorkerStats } from '../services/db';
import { Incident, Participant, BrandingConfig } from '../types';
import { AdminSetupChecklist } from './AdminSetupChecklist';

export function DashboardView({ 
  onSelectView, 
  participants, 
  branding 
}: { 
  onSelectView: (view: any) => void;
  participants: Participant[];
  branding: BrandingConfig;
}) {
  const [selectedMetric, setSelectedMetric] = useState<ComplianceMetric | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [workerStats, setWorkerStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [incData, statsData] = await Promise.all([
          getAllIncidents(),
          getWorkerStats()
        ]);
        setIncidents(incData);
        setWorkerStats(statsData);
      } catch (err) {
        console.error('Error loading data', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const aggregateScore = 82;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'green': return 'bg-green-500';
      case 'amber': return 'bg-amber-500';
      case 'red': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  return (
    <div className="space-y-10 pb-20">
      {/* Admin Setup Checklist */}
      <AdminSetupChecklist 
        participants={participants} 
        branding={branding} 
        onNavigate={onSelectView} 
      />

      {/* Top Compliance Score Section */}
      <div className="flex flex-col items-center justify-center pt-8">
        <h2 className="text-navy/40 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Master Compliance Index</h2>
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-navy/[0.03]"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={552.92}
              strokeDashoffset={552.92 * (1 - aggregateScore / 100)}
              className={`${getScoreColor(aggregateScore)} transition-all duration-1000 ease-out`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-6xl font-display font-black ${getScoreColor(aggregateScore)}`}>
              {aggregateScore}%
            </span>
            <span className="text-[10px] font-bold text-navy/40 uppercase tracking-widest mt-1">Provider Rating</span>
          </div>
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-100 flex items-center gap-2"
        >
          <TrendingUp className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-tight">+4.2% Growth from last month</span>
        </motion.div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Quick Link to Care Plan */}
        <motion.div
           whileHover={{ scale: 1.02 }}
           whileTap={{ scale: 0.98 }}
           onClick={() => onSelectView('care')}
           className="bg-navy p-8 rounded-[2.5rem] text-white flex flex-col justify-between cursor-pointer border border-navy shadow-2xl"
        >
           <div className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center text-navy mb-4">
              <LayoutDashboard className="w-6 h-6" />
           </div>
           <div>
              <h3 className="text-2xl font-bold font-display leading-tight">Access Care Management</h3>
              <p className="text-blue-200/60 text-xs mt-2 font-medium">Participant profiles, care plans, and shift logging tools.</p>
           </div>
           <div className="mt-8 flex items-center gap-2 text-gold group">
              <span className="text-[10px] font-black uppercase tracking-widest">Entry Portal</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
           </div>
        </motion.div>

        {METRICS.map((metric, idx) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => setSelectedMetric(metric)}
            className="group cursor-pointer bg-white p-6 rounded-3xl border border-navy/5 hover:border-gold hover:shadow-xl hover:shadow-gold/5 transition-all relative overflow-hidden flex flex-col justify-between"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-navy/5 transition-colors ${
                metric.status === 'red' ? 'bg-red-50 text-red-500' : 
                metric.status === 'amber' ? 'bg-amber-50 text-amber-500' : 
                'bg-app-bg text-navy group-hover:bg-gold group-hover:text-navy'
              }`}>
                <metric.icon className="w-6 h-6" />
              </div>
              <div className={`w-3 h-3 rounded-full ${getStatusBg(metric.status)} shadow-sm shadow-black/20`} />
            </div>

            <div>
              <h4 className="text-[10px] text-navy/40 font-black uppercase tracking-widest mb-1">{metric.title}</h4>
              <p className={`text-2xl font-display font-black ${
                metric.status === 'red' ? 'text-red-500' : 'text-navy'
              }`}>{metric.value}</p>
              <p className="text-[10px] text-gray-500 mt-1 font-medium leading-tight">{metric.description}</p>
            </div>

            <div className="mt-6 flex items-center justify-between">
               <span className="text-[9px] font-black text-navy/20 uppercase tracking-widest">Detail Level: High</span>
               <div className="w-8 h-8 rounded-full bg-app-bg flex items-center justify-center text-navy/20 group-hover:bg-gold group-hover:text-navy transition-all">
                  <ChevronRight className="w-4 h-4" />
               </div>
            </div>

            {metric.status === 'red' && (
              <div className="absolute top-0 right-0 left-0 h-1 bg-red-500" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Worker Hours Tracking Console */}
      <div className="bg-white rounded-[2.5rem] border border-navy/5 p-8 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold font-display text-navy">Worker Hours Tracking</h3>
            <p className="text-[10px] text-navy/40 font-black uppercase tracking-widest mt-1">Payroll & Capacity Audit</p>
          </div>
          <div className="flex gap-4">
             <div className="text-right">
                <p className="text-[8px] font-black text-navy/30 uppercase tracking-widest">Active Workers</p>
                <p className="text-xs font-bold text-navy">{workerStats.length}</p>
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-navy/5 text-[10px] font-black uppercase text-navy/30 tracking-widest">
                <th className="pb-4">Worker Name</th>
                <th className="pb-4">Weekly Hours</th>
                <th className="pb-4">Monthly Hours</th>
                <th className="pb-4">Utilisation</th>
                <th className="pb-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {loading ? (
                <tr>
                   <td colSpan={5} className="py-8 text-center text-xs text-navy/40 italic">Loading statistics...</td>
                </tr>
              ) : workerStats.length === 0 ? (
                <tr>
                   <td colSpan={5} className="py-8 text-center text-xs text-navy/40 italic">No shift data found for this period.</td>
                </tr>
              ) : workerStats.map((stat) => (
                <tr key={stat.workerId} className="group hover:bg-app-bg transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-navy/5 flex items-center justify-center font-bold text-[10px] text-navy/40">
                        {stat.workerName.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <span className="text-sm font-bold text-navy">{stat.workerName}</span>
                    </div>
                  </td>
                  <td className="py-4">
                     <span className="text-sm font-black text-navy">{stat.weekly.toFixed(1)} hrs</span>
                  </td>
                  <td className="py-4">
                     <span className="text-sm font-black text-navy/40">{stat.monthly.toFixed(1)} hrs</span>
                  </td>
                  <td className="py-4">
                     <div className="w-24 h-1.5 bg-navy/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gold" 
                          style={{ width: `${Math.min((stat.weekly / 38) * 100, 100)}%` }}
                        />
                     </div>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500 bg-green-50 px-2 py-1 rounded-md">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Reports Console */}
      <div className="bg-white rounded-[2.5rem] border border-navy/5 p-8 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold font-display text-navy">Recent Incident Reports</h3>
            <p className="text-[10px] text-navy/40 font-black uppercase tracking-widest mt-1">Status Tracking Console</p>
          </div>
          <button className="text-[10px] font-black uppercase text-gold tracking-widest bg-navy px-4 py-2 rounded-xl">View All Archive</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-navy/5 text-[10px] font-black uppercase text-navy/30 tracking-widest">
                <th className="pb-4">Incident Category</th>
                <th className="pb-4">Participant</th>
                <th className="pb-4">Date/Time</th>
                <th className="pb-4">Severity</th>
                <th className="pb-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {loading ? (
                <tr>
                   <td colSpan={5} className="py-8 text-center text-xs text-navy/40 italic">Loading records...</td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                   <td colSpan={5} className="py-8 text-center text-xs text-navy/40 italic">No incidents recorded in current audit cycle.</td>
                </tr>
              ) : incidents.map((inc) => (
                <tr key={inc.id} className="group hover:bg-app-bg transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${inc.isReportable ? 'bg-red-50 text-red-500' : 'bg-navy/5 text-navy/50'}`}>
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-navy">{inc.category}</span>
                    </div>
                  </td>
                  <td className="py-4 text-xs font-bold text-navy/60">{inc.participantName}</td>
                  <td className="py-4 text-xs font-bold text-navy/60">{inc.date} <span className="opacity-40">{inc.time}</span></td>
                  <td className="py-4">
                     <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                       inc.severity === 'Critical' ? 'bg-red-500 text-white' :
                       inc.severity === 'High' ? 'bg-orange-500 text-white' :
                       inc.severity === 'Medium' ? 'bg-gold text-navy' : 'bg-gray-100 text-gray-500'
                     }`}>
                       {inc.severity}
                     </span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${
                         inc.status === 'Submitted' ? 'bg-gold' :
                         inc.status === 'Under Review' ? 'bg-blue-500' : 'bg-green-500'
                       }`} />
                       <span className="text-[10px] font-black uppercase tracking-widest text-navy">{inc.status}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedMetric && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMetric(null)}
              className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className="flex gap-4 items-center">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-navy/5 ${
                    selectedMetric.status === 'red' ? 'bg-red-50 text-red-500' : 'bg-app-bg text-navy'
                  }`}>
                    <selectedMetric.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-bold text-navy">{selectedMetric.title}</h2>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Compliance Audit Data</p>
                  </div>
                </div>
                <button onClick={() => setSelectedMetric(null)} className="p-2 bg-app-bg rounded-full text-navy/40 hover:text-navy hover:bg-navy/10 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 pt-4 space-y-8">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Key Datapoints</h4>
                  <div className="space-y-4">
                    {selectedMetric.details.map((detail, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-app-bg p-4 rounded-xl border border-navy/5">
                        <span className="text-xs text-navy/60 font-medium">{detail.label}</span>
                        <span className="text-sm text-navy font-black">{detail.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedMetric.actionRequired && (
                  <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Urgent Internal Action Required</span>
                    </div>
                    <p className="text-xs text-red-700 font-bold leading-relaxed">{selectedMetric.actionRequired}</p>
                  </div>
                )}
              </div>

              <div className="p-8 py-6 bg-app-bg">
                <button 
                  onClick={() => setSelectedMetric(null)}
                  className="w-full bg-navy text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-navy/90 transition-all shadow-xl shadow-navy/20"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  ACKNOWLEDGE AUDIT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
