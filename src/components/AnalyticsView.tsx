import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReChartsTooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Info, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  Activity,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import { getProviderAnalytics } from '../services/db';

interface AnalyticsPayload {
  noteCompletion: number;
  handoverCompletion: number;
  medAccuracy: number;
  iddsiCompliance: number;
  incidentResolutionDays: number;
  trend: Array<{ month: string; score: number }>;
  anomalies?: Array<{ id: string; severity: 'low' | 'medium' | 'high'; title: string; summary: string }>;
}

interface MetricCardProps {
  title: string;
  providerValue: number;
  platformAvg: number;
  suffix?: string;
  isLowerBetter?: boolean;
  improvementTip: string;
}

function MetricCard({ title, providerValue, platformAvg, suffix = '%', isLowerBetter = false, improvementTip }: MetricCardProps) {
  const isAboveAvg = isLowerBetter ? providerValue <= platformAvg : providerValue >= platformAvg;
  const diff = providerValue - platformAvg;
  const [showTip, setShowTip] = useState(false);

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-navy/5 shadow-sm relative group overflow-hidden">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h4 className="text-[10px] font-black text-navy/30 uppercase tracking-widest">{title}</h4>
          <div className="flex items-baseline gap-2 mt-2">
             <span className={`text-4xl font-display font-black tracking-tighter ${isAboveAvg ? 'text-green-600' : 'text-red-500'}`}>
                {providerValue.toFixed(1)}{suffix}
             </span>
             <span className="text-[10px] font-bold text-navy/20 uppercase tracking-widest">Platform Avg: {platformAvg.toFixed(1)}{suffix}</span>
          </div>
        </div>
        <button 
          onMouseEnter={() => setShowTip(true)}
          onMouseLeave={() => setShowTip(false)}
          className="p-2 bg-app-bg text-navy/20 hover:text-navy transition-all rounded-xl"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      <div className="relative h-2 bg-app-bg rounded-full overflow-hidden mb-4">
         <motion.div 
           initial={{ width: 0 }}
           animate={{ width: `${Math.min(100, providerValue)}%` }}
           className={`h-full rounded-full ${isAboveAvg ? 'bg-green-500' : 'bg-red-500'}`}
         />
         <div className="absolute top-0 w-0.5 h-full bg-navy/20" style={{ left: `${platformAvg}%` }} />
      </div>

      <div className="flex items-center gap-2">
         {isAboveAvg ? (
           <CheckCircle2 className="w-4 h-4 text-green-500" />
         ) : (
           <AlertCircle className="w-4 h-4 text-red-500" />
         )}
         <span className={`text-[10px] font-black uppercase tracking-widest ${isAboveAvg ? 'text-green-600' : 'text-red-500'}`}>
            {isAboveAvg ? 'Above Average' : 'Action Required'}
         </span>
      </div>

      <AnimatePresence>
        {showTip && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-0 bg-navy/95 backdrop-blur-md p-8 flex flex-col justify-center text-white z-20"
          >
             <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-gold" />
                <span className="text-xs font-black uppercase tracking-widest text-gold text-white">Improvement Strategy</span>
             </div>
             <p className="text-sm font-medium leading-relaxed">
                {improvementTip}
             </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { AnimatePresence } from 'motion/react';

export function AnalyticsView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const PLATFORM_AVGS = {
    noteCompletion: 82.5,
    handoverCompletion: 88.0,
    medAccuracy: 94.2,
    iddsiCompliance: 76.4,
    incidentResolution: 5.2
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const result = await getProviderAnalytics();
        setData(result);
      } catch (error) {
        console.error('Failed to load analytics', error);
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
         <Activity className="w-12 h-12 text-navy animate-pulse" />
         <p className="text-navy/40 font-black uppercase tracking-widest text-xs">Aggregating Compliance Data...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
         <ShieldCheck className="w-16 h-16 text-navy/10" />
         <div>
            <h3 className="text-xl font-bold text-navy">Insufficient Data</h3>
            <p className="text-navy/40 text-sm max-w-sm mx-auto mt-2">
              We need at least 5 completed shifts to generate a meaningful compliance profile. Keep logging your activity!
            </p>
         </div>
      </div>
    );
  }

  const comparisonData = [
    { name: 'Notes', provider: data.noteCompletion, platform: PLATFORM_AVGS.noteCompletion },
    { name: 'Handovers', provider: data.handoverCompletion, platform: PLATFORM_AVGS.handoverCompletion },
    { name: 'Meds', provider: data.medAccuracy, platform: PLATFORM_AVGS.medAccuracy },
    { name: 'IDDSI', provider: data.iddsiCompliance, platform: PLATFORM_AVGS.iddsiCompliance },
  ];
  const anomalyCount = Array.isArray(data.anomalies) ? data.anomalies.length : 0;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Provider Intelligence</h2>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Live Performance vs Platform Benchmarks
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard 
          title="Progress Note Completion"
          providerValue={data.noteCompletion}
          platformAvg={PLATFORM_AVGS.noteCompletion}
          improvementTip="Implement mandatory end-of-shift cooldown periods. Workers who have 10 minutes allocated for typing notes show a 15% higher completion rate."
        />
        <MetricCard 
          title="Handover Completion"
          providerValue={data.handoverCompletion}
          platformAvg={PLATFORM_AVGS.handoverCompletion}
          improvementTip="Audit workers with 'Incomplete' handovers. Often, it's a technical barrier. Ensure all staff have the latest Avenil Mobile updates."
        />
        <MetricCard 
          title="Medication Accuracy"
          providerValue={data.medAccuracy}
          platformAvg={PLATFORM_AVGS.medAccuracy}
          improvementTip="Switch to high-contrast PRN pill alerts. Our data shows that 80% of missed doses are due to poor visibility of medication windows."
        />
        <MetricCard 
          title="Incident Resolution Time"
          providerValue={data.incidentResolutionDays}
          platformAvg={PLATFORM_AVGS.incidentResolution}
          suffix=" Days"
          isLowerBetter={true}
          improvementTip="Empower Team Leaders to resolve 'Low' severity incidents locally. Centralising all approvals adds 2.4 days to your average cycle."
        />
        <MetricCard 
          title="IDDSI Compliance Rate"
          providerValue={data.iddsiCompliance}
          platformAvg={PLATFORM_AVGS.iddsiCompliance}
          improvementTip="Enable the 'IDDSI Smart-Scan' feature. Providers who use photo-verification for Level 4/5 meals have zero audit failures in 2026."
        />

        <div className="bg-navy p-8 rounded-[2.5rem] flex flex-col justify-between text-white shadow-xl shadow-navy/20 border border-white/5">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-gold">
                 <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                 <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest">Audit Readiness Index</h4>
                 <p className="text-2xl font-display font-black text-gold">Tier 1 Elite</p>
              </div>
           </div>
           
           <p className="text-xs font-bold text-white/60 leading-relaxed mt-6">
             {anomalyCount > 0
               ? `${anomalyCount} anomaly signal${anomalyCount > 1 ? 's' : ''} detected across recent shifts. Prioritize remediation before audit export.`
               : 'No active anomaly signals detected. Current data indicates strong operational consistency.'}
           </p>

           <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mt-8 bg-white/10 hover:bg-white/20 px-4 py-2 self-start rounded-lg transition-all">
              Download Audit Pack <ChevronRight className="w-4 h-4" />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Benchmarking Chart */}
        <div className="lg:col-span-3 bg-white p-10 rounded-[2.5rem] border border-navy/5 shadow-sm">
           <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-app-bg rounded-2xl flex items-center justify-center text-navy font-black text-lg">B</div>
                 <div>
                    <h3 className="text-lg font-bold text-navy">Sector Benchmarking</h3>
                    <p className="text-xs text-navy/40 font-bold uppercase tracking-widest">Provider vs Platform Average</p>
                 </div>
              </div>
           </div>

           <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#1a2b55', fontSize: 10, fontWeight: 900, textTransform: 'uppercase' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#1a2b55', opacity: 0.3, fontSize: 10 }}
                    domain={[0, 100]}
                  />
                  <ReChartsTooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '16px' }}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: '20px' }}
                    iconType="circle"
                  />
                  <Bar dataKey="provider" name="Your Business" fill="#1a2b55" radius={[8, 8, 8, 8]} barSize={24} />
                  <Bar dataKey="platform" name="Platform Average" fill="#e2e8f0" radius={[8, 8, 8, 8]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Trend Chart */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] border border-navy/5 shadow-sm">
           <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
                 <Activity className="w-6 h-6" />
              </div>
              <div>
                 <h3 className="text-lg font-bold text-navy">Compliance Trend</h3>
                 <p className="text-xs text-navy/40 font-bold uppercase tracking-widest">Last 6 Months</p>
              </div>
           </div>

           <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#1a2b55', fontSize: 10, fontWeight: 900 }} 
                  />
                  <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                  <ReChartsTooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#b4963c" 
                    strokeWidth={4} 
                    dot={{ fill: '#b4963c', strokeWidth: 2, r: 6, stroke: '#fff' }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
           </div>

           <div className="mt-8 pt-8 border-t border-navy/5 flex items-center justify-between">
              <div>
                 <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Strategic Direction</p>
                 <p className="text-sm font-bold text-navy mt-1 flex items-center gap-2">
                    Stable Growth <TrendingUp className="w-4 h-4 text-green-500" />
                 </p>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Next Internal Audit</p>
                 <p className="text-sm font-bold text-navy mt-1">July 15, 2026</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
