import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  Shield, 
  Phone, 
  Calendar, 
  Award, 
  Heart, 
  History,
  TrendingUp,
  Clock,
  Camera,
  MapPin,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { UserProfile, ShiftSummary } from '../types';
import { getWorkerShifts } from '../services/db';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdatePhoto: (url: string) => void;
}

export function ProfileView({ profile, onUpdatePhoto }: ProfileViewProps) {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadShifts = async () => {
      try {
        const data = await getWorkerShifts(profile.uid);
        setShifts(data);
      } catch (err) {
        console.error('Error loading shifts', err);
      } finally {
        setLoading(false);
      }
    };
    loadShifts();
  }, [profile.uid]);

  const stats = {
    weekly: shifts.filter(s => {
      const d = new Date(s.date);
      const now = new Date();
      return (now.getTime() - d.getTime()) <= 7 * 24 * 60 * 60 * 1000;
    }).reduce((acc, s) => acc + (s.totalHours || 0), 0),
    monthly: shifts.filter(s => {
      const d = new Date(s.date);
      const now = new Date();
      return (now.getTime() - d.getTime()) <= 30 * 24 * 60 * 60 * 1000;
    }).reduce((acc, s) => acc + (s.totalHours || 0), 0),
    yearly: shifts.filter(s => {
      const d = new Date(s.date);
      const now = new Date();
      return (now.getTime() - d.getTime()) <= 365 * 24 * 60 * 60 * 1000;
    }).reduce((acc, s) => acc + (s.totalHours || 0), 0),
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-24">
      {/* Profile Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card overflow-hidden"
      >
        <div className="h-48 gradient-navy relative">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
        </div>
        <div className="px-8 pb-8 -mt-20 relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6">
          <div className="relative group">
            <div className="w-40 h-40 rounded-[2.5rem] bg-white p-1 shadow-2xl">
              <img 
                src={profile.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName)}&background=1B2A4A&color=fff&size=200`} 
                className="w-full h-full rounded-[2.3rem] object-cover"
                alt={profile.fullName}
              />
            </div>
            <button className="absolute bottom-2 right-2 p-3 bg-gold text-navy rounded-2xl shadow-xl hover:bg-gold-hover transition-all shimmer-gold">
               <Camera className="w-5 h-5 font-bold" />
            </button>
          </div>
          
          <div className="flex-1 text-center md:text-left mb-4">
            <h1 className="text-4xl font-display font-black text-navy">{profile.fullName}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-3">
              <div className="flex items-center gap-2 text-navy/60 font-medium">
                <Shield className="w-4 h-4 text-gold" />
                <span className="text-sm">{profile.role}</span>
              </div>
              <div className="flex items-center gap-2 text-navy/60 font-medium">
                <Mail className="w-4 h-4 text-gold" />
                <span className="text-sm">{profile.email}</span>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-2 text-navy/60 font-medium">
                  <Phone className="w-4 h-4 text-gold" />
                  <span className="text-sm">{profile.phone}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-3">
             <button className="px-6 py-3 rounded-2xl bg-navy text-white font-bold text-sm shadow-xl shadow-navy/20 hover:scale-[1.02] transition-all">
                Edit Profile
             </button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stats Column */}
        <div className="lg:col-span-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="premium-card p-8"
          >
            <h3 className="text-xs font-black uppercase text-navy/30 tracking-[0.2em] mb-8">Labour Statistics</h3>
            <div className="space-y-6">
              {[
                { label: 'Weekly Hours', value: stats.weekly, target: 38, icon: Clock, color: 'text-blue-500' },
                { label: 'Monthly Hours', value: stats.monthly, target: 160, icon: Calendar, color: 'text-gold' },
                { label: 'Annual Total', value: stats.yearly, target: 1900, icon: TrendingUp, color: 'text-green-500' }
              ].map((stat, i) => (
                <div key={i} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <div className="flex items-center gap-3">
                       <div className={`p-2 rounded-xl bg-app-bg ${stat.color}`}>
                          <stat.icon className="w-4 h-4" />
                       </div>
                       <span className="text-sm font-bold text-navy/60">{stat.label}</span>
                    </div>
                    <span className="text-lg font-black text-navy">{stat.value.toFixed(1)}h</span>
                  </div>
                  <div className="h-2 bg-navy/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((stat.value / stat.target) * 100, 100)}%` }}
                      transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                      className={`h-full ${stat.color.replace('text', 'bg')}`} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="premium-card p-8"
          >
            <h3 className="text-xs font-black uppercase text-navy/30 tracking-[0.2em] mb-6">Compliance & Certs</h3>
            <div className="space-y-4">
               <div className="p-4 bg-app-bg rounded-2xl border border-navy/5">
                  <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest mb-1">NDIS Screening</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-navy">{profile.screeningCheckNumber || 'N/A'}</span>
                    <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-0.5 rounded uppercase">Verified</span>
                  </div>
                  <p className="text-[10px] text-navy/60 mt-1">Expires: {profile.screeningCheckExpiry || 'TBD'}</p>
               </div>
               
               <div className="p-4 bg-app-bg rounded-2xl border border-navy/5">
                  <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest mb-2">Qualifications</p>
                  <div className="space-y-2">
                    {(profile.qualifications || ['Cert III Ind. Support', 'First Aid & CPR']).map((q, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs font-bold text-navy/70">
                         <Award className="w-3 h-3 text-gold" /> {q}
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Content Column */}
        <div className="lg:col-span-2 space-y-8">
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.3 }}
             className="premium-card p-8"
           >
              <h3 className="text-xs font-black uppercase text-navy/30 tracking-[0.2em] mb-6 flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500 animate-pulse" /> Emergency Contact
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-app-bg p-6 rounded-[2rem] border border-navy/5">
                   <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest mb-1">Contact Name</p>
                   <p className="text-lg font-bold text-navy">{profile.emergencyContact?.name || 'Pending Details'}</p>
                   <p className="text-xs text-navy/40 font-medium">{profile.emergencyContact?.relationship || 'Not Specified'}</p>
                </div>
                <div className="bg-app-bg p-6 rounded-[2rem] border border-navy/5">
                   <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest mb-1">Direct Phone</p>
                   <p className="text-lg font-bold text-navy underline decoration-gold underline-offset-4">{profile.emergencyContact?.phone || 'Not Provided'}</p>
                   <button className="mt-4 w-full py-3 bg-navy text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-navy/10">
                      <Phone className="w-3 h-3" /> Call Contact
                   </button>
                </div>
              </div>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.4 }}
             className="premium-card p-0 overflow-hidden"
           >
              <div className="p-8 border-b border-navy/5 flex justify-between items-center">
                 <h3 className="text-xs font-black uppercase text-navy/30 tracking-[0.2em] flex items-center gap-2">
                   <History className="w-4 h-4" /> Shift History
                 </h3>
                 <button className="text-[10px] font-black text-gold uppercase tracking-widest hover:underline decoration-2">Export Full Report</button>
              </div>
              <div className="divide-y divide-navy/5 max-h-[600px] overflow-y-auto">
                 {loading ? (
                    <div className="p-12 text-center text-xs text-navy/40 italic">Retrieving secure shift records...</div>
                 ) : shifts.length > 0 ? (
                    shifts.map((shift, i) => (
                      <div key={i} className="p-6 hover:bg-app-bg transition-colors flex justify-between items-center group">
                         <div className="flex items-center gap-6">
                            <div className="text-center">
                               <p className="text-[10px] font-black text-navy/20 uppercase">{new Date(shift.date).toLocaleString('en-AU', { month: 'short' })}</p>
                               <p className="text-xl font-black text-navy leading-none">{new Date(shift.date).getDate()}</p>
                            </div>
                            <div>
                               <p className="text-sm font-bold text-navy">{shift.participantName}</p>
                               <div className="flex items-center gap-3 mt-1">
                                  <span className="text-[10px] font-medium text-navy/40">{shift.startTime} - {shift.endTime}</span>
                                  <span className="w-1 h-1 rounded-full bg-navy/20" />
                                  <span className="text-[10px] font-bold text-navy/60">{shift.totalHours} hrs</span>
                               </div>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="hidden md:flex gap-1">
                               {shift.clockInSelfie && <div className="w-8 h-8 rounded-lg border-2 border-white shadow-sm overflow-hidden"><img src={shift.clockInSelfie} className="w-full h-full object-cover" /></div>}
                               {shift.clockOutSelfie && <div className="w-8 h-8 rounded-lg border-2 border-white shadow-sm overflow-hidden -ml-3"><img src={shift.clockOutSelfie} className="w-full h-full object-cover" /></div>}
                            </div>
                            <div className="w-10 h-10 rounded-2xl bg-white border border-navy/5 flex items-center justify-center text-navy/20 group-hover:bg-gold group-hover:text-navy transition-all shadow-sm">
                               <ChevronRight className="w-5 h-5" />
                            </div>
                         </div>
                      </div>
                    ))
                 ) : (
                    <div className="p-12 text-center text-xs text-navy/40 italic">No historical data available.</div>
                 )}
              </div>
           </motion.div>
        </div>
      </div>
    </div>
  );
}
