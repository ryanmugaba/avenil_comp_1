import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Palette, 
  Upload, 
  Check, 
  ExternalLink, 
  Crown, 
  Lock,
  Building2,
  Image as ImageIcon
} from 'lucide-react';
import { BrandingConfig, SubscriptionTier } from '../types';
import { saveBranding } from '../services/db';

interface BrandingSettingsProps {
  config: BrandingConfig;
  onUpdate: (newConfig: BrandingConfig) => void;
}

export function BrandingSettings({ config, onUpdate }: BrandingSettingsProps) {
  const [localConfig, setLocalConfig] = useState<BrandingConfig>(config);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const canUseBranding = localConfig.tier === 'Provider' || localConfig.tier === 'Enterprise';

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveBranding(localConfig);
      onUpdate(localConfig);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save branding:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalConfig({ ...localConfig, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-2">
        <div className="w-12 h-12 bg-navy rounded-2xl flex items-center justify-center">
          <Palette className="w-6 h-6 text-gold" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-navy">Corporate Identity & Branding</h2>
          <p className="text-gray-500 text-sm">Customise Avenil to match your organisation's visual identity.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Editor */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Business Name</label>
                {!canUseBranding && <span className="flex items-center gap-1 text-[9px] font-bold text-gold"><Lock className="w-2 h-2" /> PREMIUM ONLY</span>}
              </div>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input 
                  type="text"
                  value={localConfig.businessName}
                  onChange={(e) => setLocalConfig({...localConfig, businessName: e.target.value})}
                  placeholder="e.g. Acme Disability Services"
                  className="w-full bg-app-bg border-none rounded-xl pl-12 pr-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-navy outline-none"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Company Logo</label>
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-app-bg rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                  {localConfig.logoUrl ? (
                    <img src={localConfig.logoUrl} alt="Preview" className="w-full h-full object-contain p-2" referrerPolicy="no-referrer" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="cursor-pointer bg-navy text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-navy/90 transition-all inline-block">
                    {localConfig.logoUrl ? 'Change Logo' : 'Upload Logo'}
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                  <p className="text-[10px] text-gray-400">Recommended: Transparent PNG, min 400x100px.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Primary Colour</label>
                <div className="flex items-center gap-3 bg-app-bg rounded-xl p-3">
                  <input 
                    type="color" 
                    value={localConfig.primaryColor}
                    onChange={(e) => setLocalConfig({...localConfig, primaryColor: e.target.value})}
                    className="w-8 h-8 rounded-lg overflow-hidden border-none pointer-cursor"
                  />
                  <span className="text-xs font-mono font-bold text-navy uppercase">{localConfig.primaryColor}</span>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Secondary Colour</label>
                <div className="flex items-center gap-3 bg-app-bg rounded-xl p-3">
                  <input 
                    type="color" 
                    value={localConfig.secondaryColor}
                    onChange={(e) => setLocalConfig({...localConfig, secondaryColor: e.target.value})}
                    className="w-8 h-8 rounded-lg overflow-hidden border-none pointer-cursor"
                  />
                  <span className="text-xs font-mono font-bold text-navy uppercase">{localConfig.secondaryColor}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-navy">Use Custom Branding</p>
                  <p className="text-[10px] text-gray-500">Apply these settings across the entire interface.</p>
                </div>
                <button 
                  onClick={() => canUseBranding && setLocalConfig({...localConfig, useCustomBranding: !localConfig.useCustomBranding})}
                  disabled={!canUseBranding}
                  className={`w-12 h-6 rounded-full transition-all relative ${
                    localConfig.useCustomBranding ? 'bg-navy' : 'bg-gray-200'
                  } ${!canUseBranding ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <motion.div 
                    animate={{ x: localConfig.useCustomBranding ? 24 : 4 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </button>
              </div>
            </div>

            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="w-full bg-gold text-navy py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:scale-[1.02] transition-all shadow-lg shadow-gold/20"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
              ) : saveSuccess ? (
                <><Check className="w-4 h-4" /> Branding Saved Successfully</>
              ) : (
                <>Save Custom Branding</>
              )}
            </button>
          </div>

          {!canUseBranding && (
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex gap-4">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <Crown className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="text-sm font-black text-navy uppercase tracking-tight mb-1">Corporate Tier Required</p>
                <p className="text-xs text-navy/60 leading-relaxed mb-4">
                  Custom branding is only available on the Provider tier ($39/month) and above. Unlock professional PDF exports and white-labelled dashboards.
                </p>
                <button className="bg-navy text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-navy/90 transition-all flex items-center gap-2">
                  Upgrade Now <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preview */}
        <div className="space-y-6">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Instant Preview</h3>
          
          <div className="bg-app-bg rounded-3xl p-8 border border-white shadow-2xl relative overflow-hidden min-h-[500px]">
             {/* Mock Header */}
             <div className="flex items-center justify-between mb-12">
               <div className="flex items-center gap-3">
                 {localConfig.logoUrl ? (
                   <img src={localConfig.logoUrl} alt="Logo" className="h-6 w-auto" referrerPolicy="no-referrer" />
                 ) : (
                   <>
                    <div className="w-6 h-6 bg-gold rounded-md flex items-center justify-center font-bold text-navy">A</div>
                    <h1 className="text-lg font-bold tracking-tight uppercase">AVENIL</h1>
                   </>
                 )}
               </div>
               <div className="w-8 h-8 rounded-full bg-gray-200" />
             </div>

             {/* Mock Content */}
             <div className="space-y-6">
                <div className="h-32 rounded-2xl bg-white p-6 shadow-sm flex items-end justify-between" style={{ borderLeft: `4px solid ${localConfig.primaryColor}` }}>
                   <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Quarterly Revenue</p>
                     <p className="text-2xl font-black text-navy">$142,500</p>
                   </div>
                   <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${localConfig.primaryColor}20` }}>
                      <TrendingUp className="w-6 h-6" style={{ color: localConfig.primaryColor }} />
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="h-24 rounded-2xl bg-white p-4 shadow-sm" style={{ borderLeft: `4px solid ${localConfig.secondaryColor}` }}>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Active Staff</p>
                      <p className="text-xl font-black text-navy">24</p>
                   </div>
                   <div className="h-24 rounded-2xl bg-white p-4 shadow-sm" style={{ borderLeft: `4px solid ${localConfig.primaryColor}` }}>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Open Incidents</p>
                      <p className="text-xl font-black text-navy">0</p>
                   </div>
                </div>

                <div className="h-40 rounded-2xl bg-white p-6 shadow-sm space-y-4">
                   <div className="flex justify-between">
                     <div className="w-24 h-2 bg-gray-100 rounded" />
                     <div className="w-8 h-2 bg-gray-100 rounded" />
                   </div>
                   <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full w-[70%]" style={{ backgroundColor: localConfig.primaryColor }} />
                   </div>
                   <div className="pt-2">
                     <button className="w-full py-2 rounded-lg text-[8px] font-black uppercase tracking-widest text-white transition-all hover:opacity-90" style={{ backgroundColor: localConfig.primaryColor }}>
                        Generate Brand Report
                     </button>
                   </div>
                </div>
             </div>

             <div className="absolute bottom-6 right-6">
                <p className="text-[9px] font-bold text-gray-300 italic">Preview Mode &bull; {localConfig.businessName || 'AVENIL'}</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}
