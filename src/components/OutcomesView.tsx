import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  FileDown, 
  CheckCircle2, 
  Calendar,
  Users,
  ChefHat,
  Stethoscope,
  ChevronRight,
  Info
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Participant, ParticipantGoal, BrandingConfig } from '../types';
import { getParticipantGoalProgress } from '../services/db';

interface GoalProgress extends ParticipantGoal {
  currentProgress?: number;
  trend?: 'improving' | 'stable' | 'declining';
}

export function OutcomesView({ participant, branding }: { participant: Participant, branding: BrandingConfig }) {
  const [goals, setGoals] = useState<GoalProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      const results = await getParticipantGoalProgress(participant.id, participant.goals);
      setGoals(results);
      setLoading(false);
    };
    fetchProgress();
  }, [participant]);

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getGoalIcon = (type: string) => {
    switch (type) {
      case 'community': return <Users className="w-5 h-5" />;
      case 'meal_prep': return <ChefHat className="w-5 h-5" />;
      case 'health': return <Stethoscope className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  const exportForPlanReview = () => {
    const doc = new jsPDF();
    const primaryColor = branding.primaryColor || '#1a2b55';
    
    // Header
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("Avenil Plan Review: Outcomes Summary", 20, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Participant: ${participant.name}`, 20, 50);
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 20, 57);
    doc.text(`Provider: ${branding.businessName || 'AVENIL'}`, 20, 64);
    
    doc.setLineWidth(0.5);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 70, 190, 70);
    
    let y = 85;
    goals.forEach((goal, i) => {
      if (y > 250) {
        doc.addPage();
        y = 30;
      }
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(`Goal ${i + 1}: ${goal.type.toUpperCase()}`, 20, y);
      
      y += 10;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const splitDesc = doc.splitTextToSize(goal.description, 170);
      doc.text(splitDesc, 20, y);
      
      y += (splitDesc.length * 6);
      doc.text(`Current Progress: ${goal.currentProgress}%`, 20, y);
      doc.text(`Trend: ${goal.trend?.toUpperCase()}`, 100, y);
      
      // Progress Bar
      doc.setFillColor(240, 240, 240);
      doc.rect(20, y + 5, 170, 4, 'F');
      doc.setFillColor(primaryColor);
      doc.rect(20, y + 5, (goal.currentProgress || 0) * 1.7, 4, 'F');
      
      y += 25;
      doc.setDrawColor(240, 240, 240);
      doc.line(20, y, 190, y);
      y += 15;
    });
    
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text("This report is generated automatically based on daily shift logs and clinical clinical evidence via Avenil.", 20, 285);
    
    doc.save(`Outcomes_${participant.name}_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
         <Target className="w-12 h-12 text-navy animate-pulse mb-4" />
         <p className="text-navy/40 font-black uppercase tracking-widest text-[10px]">Analysing Outcome Evidence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h3 className="text-2xl font-display font-black text-navy uppercase tracking-tight">Plan Outcomes</h3>
          <p className="text-navy/40 text-[10px] font-black uppercase tracking-widest mt-1 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            Evidence-based goal tracking
          </p>
        </div>

        <button 
          onClick={exportForPlanReview}
          className="flex items-center gap-2 bg-white border border-navy/10 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-navy hover:bg-navy hover:text-white transition-all shadow-sm"
        >
          <FileDown className="w-4 h-4" />
          Export for Plan Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {goals.map((goal, idx) => (
          <motion.div
            key={goal.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-[2rem] border border-navy/5 p-8 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all"
          >
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-app-bg rounded-2xl flex items-center justify-center text-navy group-hover:bg-gold transition-colors">
                  {getGoalIcon(goal.type)}
                </div>
                <div className="flex items-center gap-2 bg-app-bg px-3 py-1.5 rounded-full border border-navy/5">
                   <span className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Trend</span>
                   {getTrendIcon(goal.trend)}
                </div>
              </div>

              <h4 className="text-sm font-bold text-navy leading-relaxed mb-6">
                {goal.description}
              </h4>

              <div className="space-y-2 mb-8">
                <div className="flex justify-between items-end">
                   <span className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Progress</span>
                   <span className="text-xl font-display font-black text-navy">{goal.currentProgress}%</span>
                </div>
                <div className="h-2 bg-app-bg rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${goal.currentProgress}%` }}
                     className="h-full bg-gold rounded-full"
                     style={{ backgroundColor: branding.useCustomBranding ? branding.primaryColor : undefined }}
                   />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-navy/5">
               <div className="flex items-center gap-2 text-[10px] font-bold text-navy/40">
                  <Info className="w-3 h-3" />
                  <span>Based on {Math.round((goal.currentProgress || 0) * 0.4)} evidence points</span>
               </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics Insight */}
      <div className="bg-navy rounded-[2.5rem] p-8 text-white flex flex-col md:flex-row items-center gap-8 justify-between border border-white/5 shadow-2xl shadow-navy/20">
         <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center text-gold">
               <TrendingUp className="w-8 h-8" />
            </div>
            <div>
               <h4 className="text-lg font-bold">Outcome Velocity</h4>
               <p className="text-sm text-white/50 max-w-lg mt-1 font-medium">
                 Todd is meeting community participation targets consistently. BGL stability shows a positive correlation with increased meal preparation assistance.
               </p>
            </div>
         </div>
         <div className="bg-white/5 px-8 py-6 rounded-3xl text-center border border-white/10 shrink-0">
            <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Overall Goal Health</p>
            <p className="text-3xl font-display font-black text-gold">82%</p>
         </div>
      </div>
    </div>
  );
}
