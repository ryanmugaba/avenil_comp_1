import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  AlertCircle, 
  DollarSign, 
  Calendar,
  PieChart
} from 'lucide-react';
import { ParticipantBudget } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BudgetPanelProps {
  budget: ParticipantBudget;
}

export function BudgetPanel({ budget }: BudgetPanelProps) {
  const calculateProjection = (category: any) => {
    const remaining = category.total - category.used;
    if (category.dailyBurnRate === 0) return { daysRemaining: Infinity, isOverspending: false, isUnderspending: false };
    
    const daysRemainingBudget = remaining / category.dailyBurnRate;
    
    const reviewDate = new Date(category.reviewDate);
    const today = new Date();
    const daysUntilReview = (reviewDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    
    const isOverspending = daysRemainingBudget < daysUntilReview;
    
    // Calculate if they will underspend by more than 20%
    const totalProjectedSpend = category.used + (category.dailyBurnRate * daysUntilReview);
    const underspendThreshold = category.total * 0.8;
    const isUnderspending = totalProjectedSpend < underspendThreshold;

    return {
      daysRemaining: Math.floor(daysRemainingBudget),
      isOverspending,
      isUnderspending,
      projectedDate: new Date(today.getTime() + daysRemainingBudget * (24 * 60 * 60 * 1000)).toLocaleDateString('en-AU')
    };
  };

  // Sample data for the chart
  const chartData = [
    { name: 'Jan', spend: 4000 },
    { name: 'Feb', spend: 3000 },
    { name: 'Mar', spend: 5000 },
    { name: 'Apr', spend: 4500 },
    { name: 'May', spend: budget.categories[0].used / 5 }, // Just illustrative
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Plan Budget Analytics</h3>
        <PieChart className="w-4 h-4 text-navy/20" />
      </div>

      <div className="space-y-8">
        {budget.categories.map((cat, idx) => {
          const projection = calculateProjection(cat);
          const percentUsed = (cat.used / cat.total) * 100;

          return (
            <div key={idx} className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm font-black text-navy">{cat.title}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">PlanReview: {cat.reviewDate}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-navy">${cat.used.toLocaleString()}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">of ${cat.total.toLocaleString()} used</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentUsed}%` }}
                  className={`h-full transition-all ${
                    projection.isOverspending ? 'bg-red-500' : projection.isUnderspending ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-app-bg p-3 rounded-lg border border-navy/5">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Daily Burn Rate</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3 h-3 text-navy/40" />
                    <span className="text-xs font-bold text-navy">${cat.dailyBurnRate.toFixed(2)}/day</span>
                  </div>
                </div>
                <div className="bg-app-bg p-3 rounded-lg border border-navy/5">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Exhaustion Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3 text-navy/40" />
                    <span className="text-xs font-bold text-navy">{projection.projectedDate}</span>
                  </div>
                </div>
              </div>

              {/* Alerts */}
              {projection.isOverspending && (
                <div className="bg-red-50 border border-red-100 p-3 rounded-lg flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-red-800 leading-tight">
                    Budget projected to exhaust before plan review. Review service delivery immediately.
                  </p>
                </div>
              )}

              {projection.isUnderspending && (
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-amber-800 leading-tight">
                    Participant may be underutilising their plan. Consider reviewing support frequency.
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Spend Chart */}
        <div className="pt-6 border-t border-gray-100">
           <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4">Core Spend Trend (6 Months)</h4>
           <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                      labelStyle={{ display: 'none' }}
                      itemStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#1a2b4b' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="spend" 
                      stroke="#d4af37" 
                      strokeWidth={3} 
                      dot={{ r: 4, fill: '#d4af37', strokeWidth: 0 }} 
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                 </LineChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
}
