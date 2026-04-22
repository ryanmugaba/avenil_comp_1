import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Mail, 
  ArrowRight,
  X,
  CheckCircle2,
  Lock,
  UserCheck,
  Briefcase
} from 'lucide-react';
import { StaffMember, UserRole } from '../types';
import { saveStaffMember, getAllStaff } from '../services/db';

export function StaffView() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Support Worker' as UserRole
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    const data = await getAllStaff();
    setStaff(data as StaffMember[]);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveStaffMember(formData);
      await loadStaff();
      setShowAddModal(false);
      setFormData({ name: '', email: '', role: 'Support Worker' });
    } catch (error) {
      alert("Failed to add staff member.");
    } finally {
      setIsSaving(false);
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'Admin': return 'bg-red-50 text-red-600 border-red-100';
      case 'Team Leader': return 'bg-gold/10 text-gold border-gold/10';
      default: return 'bg-blue-50 text-blue-600 border-blue-100';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Staff Management</h2>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1">Practice Workforce Portal</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-navy text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-navy/20 hover:scale-[1.02] transition-all"
        >
          <UserPlus className="w-5 h-5" />
          ADD TEAM MEMBER
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map((member, idx) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white p-6 rounded-[2rem] border border-navy/5 relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-app-bg rounded-2xl flex items-center justify-center border border-navy/5">
                <Users className="w-6 h-6 text-navy" />
              </div>
              <span className={`text-[9px] font-black uppercase px-2 py-1 rounded border tracking-widest ${getRoleBadge(member.role)}`}>
                {member.role}
              </span>
            </div>

            <h3 className="font-display font-bold text-lg text-navy">{member.name}</h3>
            <div className="flex items-center gap-2 text-navy/40 mt-1 mb-6">
              <Mail className="w-3 h-3" />
              <span className="text-[10px] font-bold">{member.email}</span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-navy/5">
               <span className="text-[9px] font-black text-navy/20 uppercase tracking-widest">Added {new Date(member.addedAt).toLocaleDateString()}</span>
               <button className="p-2 text-navy/20 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
               </button>
            </div>
          </motion.div>
        ))}

        {staff.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-navy/5 rounded-[3rem]">
            <Users className="w-12 h-12 text-navy/10 mx-auto mb-4" />
            <p className="text-navy/40 font-bold uppercase tracking-widest text-sm">No team members added yet</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleAdd}>
                <div className="p-8 pb-4 flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-navy">New Team Member</h2>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Permissions Assignment</p>
                  </div>
                  <button type="button" onClick={() => setShowAddModal(false)} className="p-2 bg-app-bg rounded-full text-navy/40 hover:text-navy">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-8 pt-4 space-y-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</label>
                    <div className="relative">
                      <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
                      <input 
                        required
                        type="text" 
                        placeholder="e.g. Sarah Conners"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-app-bg border-none rounded-xl pl-12 pr-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Work Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
                      <input 
                        required
                        type="email" 
                        placeholder="sarah@provider.com"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-app-bg border-none rounded-xl pl-12 pr-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Access Role</label>
                    <div className="grid grid-cols-1 gap-2">
                      {(['Support Worker', 'Team Leader', 'Admin'] as UserRole[]).map(role => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setFormData({...formData, role})}
                          className={`flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${
                            formData.role === role 
                              ? 'bg-navy border-navy text-white' 
                              : 'bg-app-bg border-transparent text-navy/60 hover:bg-white hover:border-navy/10'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                             formData.role === role ? 'bg-gold/20' : 'bg-navy/5'
                          }`}>
                             {role === 'Admin' ? <Lock className="w-4 h-4" /> : 
                              role === 'Team Leader' ? <Shield className="w-4 h-4" /> : 
                              <Briefcase className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight">{role}</p>
                            <p className={`text-[10px] opacity-60 ${formData.role === role ? 'text-blue-100' : ''}`}>
                              {role === 'Admin' ? 'Full practice access' : 
                               role === 'Team Leader' ? 'Supervisory & clinical review' : 
                               'Core shift companion tools'}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-8 py-6 bg-app-bg">
                  <button 
                    disabled={isSaving}
                    className="w-full bg-navy text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-navy/90 transition-all shadow-xl shadow-navy/20"
                  >
                    {isSaving ? 'Registering...' : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        INVITE TO PLATFORM
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
