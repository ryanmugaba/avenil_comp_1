import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Phone, 
  Mail, 
  ExternalLink, 
  UserPlus, 
  ShieldCheck,
  PlusCircle,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { MOCK_PROVIDERS } from '../constants';
import { DirectoryProvider, BrandingConfig } from '../types';

export function DirectoryView({ branding }: { branding: BrandingConfig }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState(0);
  const [showReferralModal, setShowReferralModal] = useState<DirectoryProvider | null>(null);
  const [referralSent, setReferralSent] = useState(false);

  const services = ['All', 'SIL', 'Community Access', 'Support Coordination', 'Allied Health', 'Plan Management'];
  const regions = ['All', 'Sydney West', 'Sydney South', 'Inner West', 'Central Coast', 'Blue Mountains', 'Newcastle', 'All Regions'];

  const filteredProviders = MOCK_PROVIDERS.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          provider.registrationGroups.some(g => g.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesService = serviceFilter === 'All' || provider.services.includes(serviceFilter);
    const matchesRegion = regionFilter === 'All' || provider.regions.includes(regionFilter);
    const matchesRating = provider.rating >= ratingFilter;

    return matchesSearch && matchesService && matchesRegion && matchesRating;
  });

  const handleSendReferral = () => {
    setReferralSent(true);
    setTimeout(() => {
      setShowReferralModal(null);
      setReferralSent(false);
    }, 2000);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Provider Directory</h2>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            Verified NDIS Registered Providers
          </p>
        </div>

        <button className="flex items-center gap-2 bg-navy text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-xl shadow-navy/20" style={{ backgroundColor: branding.useCustomBranding ? branding.primaryColor : undefined }}>
          <PlusCircle className="w-4 h-4" />
          List Your Service
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-navy/5 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy/20" />
            <input 
              type="text" 
              placeholder="Search by business name or registration group..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-app-bg border-none rounded-2xl pl-12 pr-6 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
            />
          </div>
          <div className="flex gap-4">
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
              <select 
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="bg-app-bg border-none rounded-2xl pl-10 pr-10 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none appearance-none cursor-pointer"
              >
                {services.map(s => <option key={s} value={s}>{s === 'All' ? 'Service Type' : s}</option>)}
              </select>
            </div>
            <div className="relative group">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
              <select 
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="bg-app-bg border-none rounded-2xl pl-10 pr-10 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none appearance-none cursor-pointer"
              >
                {regions.map(r => <option key={r} value={r}>{r === 'All' ? 'All Regions' : r}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 pt-2 border-t border-navy/5">
          <span className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Minimum Rating</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => setRatingFilter(star === ratingFilter ? 0 : star)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-all border ${
                  ratingFilter >= star 
                    ? 'bg-gold text-navy border-gold shadow-md' 
                    : 'bg-app-bg text-navy/20 border-transparent hover:border-navy/10'
                }`}
              >
                <Star className={`w-3 h-3 ${ratingFilter >= star ? 'fill-navy' : ''}`} />
                <span className="text-[10px] font-bold">{star}+</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredProviders.map((provider, idx) => (
            <motion.div
              layout
              key={provider.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-[2rem] border border-navy/5 p-6 shadow-sm hover:shadow-xl hover:shadow-gold/5 transition-all flex flex-col h-full group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-app-bg rounded-2xl flex items-center justify-center text-navy group-hover:bg-gold group-hover:text-navy transition-colors">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1.5 bg-gold/10 text-gold px-2 py-1 rounded-lg border border-gold/20">
                  <Star className="w-3.5 h-3.5 fill-gold" />
                  <span className="text-xs font-black">{provider.rating}</span>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-bold text-navy leading-tight mb-2 group-hover:text-gold transition-colors">
                  {provider.name}
                </h3>
                
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {provider.services.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-navy/5 text-navy/60 rounded text-[9px] font-bold uppercase tracking-tight">
                      {s}
                    </span>
                  ))}
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-navy/40">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-bold">{provider.regions.join(', ')}</span>
                  </div>
                  <div className="flex items-start gap-2 text-navy/40">
                    <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <div className="flex flex-wrap gap-1">
                       {provider.registrationGroups.map(g => (
                         <span key={g} className="text-[10px] font-medium leading-tight">
                           {g}{idx < provider.registrationGroups.length - 1 ? ',' : ''}
                         </span>
                       ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-navy/5 pt-6 mt-auto space-y-4">
                <div className="flex items-center justify-between">
                   <div className="flex gap-4">
                      <a href={`tel:${provider.phone}`} className="p-2 bg-app-bg text-navy/40 hover:text-navy hover:bg-navy/10 rounded-xl transition-all">
                        <Phone className="w-4 h-4" />
                      </a>
                      <a href={`mailto:${provider.email}`} className="p-2 bg-app-bg text-navy/40 hover:text-navy hover:bg-navy/10 rounded-xl transition-all">
                        <Mail className="w-4 h-4" />
                      </a>
                   </div>
                   <button 
                    onClick={() => setShowReferralModal(provider)}
                    className="flex items-center gap-2 bg-navy/5 text-navy px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gold transition-all"
                   >
                     <UserPlus className="w-4 h-4" />
                     Refer Participant
                   </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredProviders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-navy/10">
           <Building2 className="w-16 h-16 text-navy/5 mb-6" />
           <p className="text-navy/40 font-bold uppercase tracking-widest text-center">
             No providers found matching your search.<br/>
             <span className="text-xs opacity-60">Try adjusting your filters or search keywords.</span>
           </p>
        </div>
      )}

      {/* Referral Modal */}
      <AnimatePresence>
        {showReferralModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReferralModal(null)}
              className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              {!referralSent ? (
                <>
                  <div className="p-8 pb-4 flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold border border-gold/20">
                        <UserPlus className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-display font-bold text-navy">Refer Participant</h2>
                        <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">To: {showReferralModal.name}</p>
                      </div>
                    </div>
                    <button onClick={() => setShowReferralModal(null)} className="p-2 bg-app-bg rounded-full text-navy/40 hover:text-navy transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-8 pt-4 space-y-6">
                    <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-4">
                       <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
                       <div className="text-xs text-blue-800 font-medium leading-relaxed">
                          By continuing, you agree to share basic participant support needs with this provider. 
                          Medical history will not be shared until consent is formalised.
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Participant</label>
                          <select className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none appearance-none">
                            <option>Todd Harris</option>
                            <option>Sarah Mitchell</option>
                            <option>Emily Zhang</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Notes for Intake Team</label>
                          <textarea 
                            rows={3}
                            placeholder="Briefly describe the support requirement..."
                            className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none resize-none"
                          />
                       </div>
                    </div>
                  </div>

                  <div className="p-8 py-6 bg-app-bg flex gap-4">
                    <button 
                      onClick={() => setShowReferralModal(null)}
                      className="flex-1 px-6 py-4 rounded-2xl font-bold text-navy/60 hover:bg-white hover:text-navy transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSendReferral}
                      className="flex-[2] bg-navy text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-xl shadow-navy/20"
                      style={{ backgroundColor: branding.useCustomBranding ? branding.primaryColor : undefined }}
                    >
                      Send Referral Enquiry
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-20 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center border-4 border-green-100">
                      <CheckCircle2 className="w-10 h-10 text-green-500" />
                   </div>
                   <div>
                      <h3 className="text-2xl font-display font-bold text-navy">Enquiry Sent!</h3>
                      <p className="text-gray-400 font-medium">The intake team at {showReferralModal.name} has been notified.</p>
                   </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
