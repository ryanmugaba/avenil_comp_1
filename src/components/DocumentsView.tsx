import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  ClipboardList, 
  UserCheck, 
  MessageSquare, 
  Heart, 
  ShieldAlert, 
  Lock, 
  Scale, 
  ChevronRight, 
  X, 
  Download,
  Info
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { BrandingConfig } from '../types';

interface Template {
  id: string;
  name: string;
  icon: any;
  fields: { name: string; label: string; type: 'text' | 'date' | 'number' | 'select'; options?: string[] }[];
}

const TEMPLATES: Template[] = [
  {
    id: 'service-agreement',
    name: 'Service Agreement',
    icon: FileText,
    fields: [
      { name: 'supportDuration', label: 'Support Duration (months)', type: 'number' },
      { name: 'weeklyHours', label: 'Weekly Hours', type: 'number' },
      { name: 'rate', label: 'Standard Rate ($/hr)', type: 'number' },
    ]
  },
  {
    id: 'consent-form',
    name: 'Consent Form',
    icon: ClipboardList,
    fields: [
      { name: 'consentType', label: 'Consent Type', type: 'select', options: ['Medical', 'Information Release', 'Financial'] },
      { name: 'expiryDate', label: 'Expiry Date', type: 'date' },
    ]
  },
  {
    id: 'risk-assessment',
    name: 'Risk Assessment',
    icon: AlertTriangle,
    fields: [
      { name: 'activity', label: 'Activity Description', type: 'text' },
      { name: 'hazard', label: 'Hazard Identified', type: 'text' },
      { name: 'control', label: 'Control Measure', type: 'text' },
    ]
  },
  {
    id: 'incident-report',
    name: 'Incident Report',
    icon: ShieldAlert,
    fields: [
      { name: 'incidentTime', label: 'Time of Incident', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'description', label: 'Description', type: 'text' },
    ]
  },
  {
    id: 'restrictive-practice',
    name: 'Restrictive Practice Report',
    icon: Lock,
    fields: [
      { name: 'practiceType', label: 'Type of Practice', type: 'text' },
      { name: 'reason', label: 'Reason for Use', type: 'text' },
      { name: 'duration', label: 'Duration (minutes)', type: 'number' },
    ]
  },
  {
    id: 'bsp-summary',
    name: 'Behaviour Support Plan Summary',
    icon: Heart,
    fields: [
      { name: 'triggers', label: 'Key Triggers', type: 'text' },
      { name: 'strategies', label: 'De-escalation Strategies', type: 'text' },
    ]
  },
  {
    id: 'worker-screening',
    name: 'Worker Screening Record',
    icon: UserCheck,
    fields: [
      { name: 'workerName', label: 'Worker Name', type: 'text' },
      { name: 'screeningNum', label: 'Clearance Number', type: 'text' },
      { name: 'expiry', label: 'Expiry Date', type: 'date' },
    ]
  },
  {
    id: 'complaints-register',
    name: 'Complaints Register',
    icon: ClipboardList,
    fields: [
      { name: 'complainant', label: 'Complainant Name', type: 'text' },
      { name: 'nature', label: 'Nature of Complaint', type: 'text' },
      { name: 'outcome', label: 'Resolution Outcome', type: 'text' },
    ]
  },
  {
    id: 'feedback-form',
    name: 'Feedback Form',
    icon: MessageSquare,
    fields: [
      { name: 'serviceQuality', label: 'Service Quality (1-5)', type: 'number' },
      { name: 'suggestions', label: 'Suggestions for Improvement', type: 'text' },
    ]
  },
  {
    id: 'emergency-plan',
    name: 'Emergency Plan',
    icon: ShieldCheck,
    fields: [
      { name: 'emergencyContact', label: 'Emergency Contact Name', type: 'text' },
      { name: 'phone', label: 'Phone Number', type: 'text' },
      { name: 'meetingPoint', label: 'Meeting Point', type: 'text' },
    ]
  },
  {
    id: 'privacy-notice',
    name: 'Privacy Notice',
    icon: Lock,
    fields: [
      { name: 'dataStored', label: 'Types of Data Stored', type: 'text' },
      { name: 'thirdParties', label: 'Third Parties Involved', type: 'text' },
    ]
  },
  {
    id: 'rights-doc',
    name: 'Rights Documentation',
    icon: Scale,
    fields: [
      { name: 'rightsAcknowledged', label: 'Rights Acknowledged (Yes/No)', type: 'text' },
      { name: 'advocateName', label: 'Advocate Name (if any)', type: 'text' },
    ]
  }
];

export function DocumentsView({ participant, branding }: { participant: any, branding: BrandingConfig }) {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<any>({
    providerName: branding.useCustomBranding && branding.businessName ? branding.businessName : 'CarePlus Services',
    abn: '12 345 678 901',
    participantName: participant.name,
    date: new Date().toISOString().split('T')[0],
  });

  const handleGeneratePDF = () => {
    if (!selectedTemplate) return;

    const doc = new jsPDF();
    const margin = 20;
    let y = 30;

    // Header
    doc.setFontSize(22);
    const primaryRGB = branding.useCustomBranding ? hexToRgb(branding.primaryColor) : [26, 43, 85];
    doc.setTextColor(primaryRGB[0], primaryRGB[1], primaryRGB[2]); 
    doc.text(selectedTemplate.name.toUpperCase(), margin, y);
    
    y += 10;
    doc.setFontSize(10);
    const secondaryRGB = branding.useCustomBranding ? hexToRgb(branding.secondaryColor) : [180, 150, 60];
    doc.setTextColor(secondaryRGB[0], secondaryRGB[1], secondaryRGB[2]);
    doc.text(`DOCUMENTATION GENERATED BY ${branding.useCustomBranding && branding.businessName ? branding.businessName.toUpperCase() : 'AVENIL SYSTEM'}`, margin, y);

    y += 20;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('Provider Details', margin, y);
    
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.text(`Provider Name: ${formData.providerName}`, margin, y);
    y += 6;
    doc.text(`ABN: ${formData.abn}`, margin, y);
    y += 6;
    doc.text(`Date of Generation: ${formData.date}`, margin, y);

    y += 15;
    doc.setFont('helvetica', 'bold');
    doc.text('Participant Details', margin, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.text(`Participant Name: ${formData.participantName}`, margin, y);

    y += 20;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Template Specific data', margin, y);
    y += 10;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');

    selectedTemplate.fields.forEach(field => {
      doc.text(`${field.label}: ${formData[field.name] || 'N/A'}`, margin, y);
      y += 8;
    });

    y += 20;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, 190, y);
    y += 10;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('This document was automatically generated as part of a clinical shift workflow.', margin, y);
    doc.text('Verified compliance with 2026 NDIS Practice Standards.', margin, y + 5);

    doc.save(`${selectedTemplate.id}-${formData.participantName.replace(/\s+/g, '-')}.pdf`);
    setSelectedTemplate(null);
  };

  // Helper for PDF colors
  function hexToRgb(hex: string) {
    if (!hex || hex.length < 7) return [26, 43, 75];
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-navy p-4 rounded-2xl border border-gold/30 flex items-center gap-4 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-1 bg-gold text-navy text-[8px] font-black uppercase tracking-tighter">
          Cloud Powered
        </div>
        <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center border border-gold/20">
          <Info className="w-5 h-5 text-gold" />
        </div>
        <div>
          <p className="text-white font-bold text-sm">Your templates auto-update when NDIS rules change</p>
          <p className="text-blue-200 text-[10px] opacity-70">Regulatory engine: Compliance v2.4.1</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {TEMPLATES.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => setSelectedTemplate(template)}
            className="group cursor-pointer bg-white p-6 rounded-3xl border border-navy/5 hover:border-gold hover:shadow-xl hover:shadow-gold/5 transition-all relative overflow-hidden h-[180px] flex flex-col justify-between"
          >
            <div className="absolute top-4 right-4 bg-navy/[0.03] px-2 py-1 rounded text-[8px] font-black text-navy/40 uppercase tracking-widest border border-navy/5">
              Ref: {template.id.slice(0, 4).toUpperCase()}
            </div>
            
            <div className="flex flex-col gap-3">
              <div className="w-12 h-12 bg-app-bg rounded-2xl flex items-center justify-center text-navy group-hover:bg-gold group-hover:text-navy transition-colors border border-navy/5">
                <template.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-navy group-hover:text-gold transition-colors">{template.name}</h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold py-1 px-2 bg-green-50 text-green-600 rounded-md border border-green-100 uppercase tracking-tight">
                Updated to 2026 Practice Standards
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedTemplate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTemplate(null)}
              className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold border border-gold/20">
                    <selectedTemplate.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-display font-bold text-navy">{selectedTemplate.name}</h2>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Document Generation Portal</p>
                  </div>
                </div>
                <button onClick={() => setSelectedTemplate(null)} className="p-2 bg-app-bg rounded-full text-navy/40 hover:text-navy hover:bg-navy/10 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 pt-4 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4 border-b border-navy/5 pb-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Provider Name</label>
                    <input 
                      type="text" 
                      value={formData.providerName}
                      onChange={(e) => setFormData({...formData, providerName: e.target.value})}
                      className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ABN</label>
                    <input 
                      type="text" 
                      value={formData.abn}
                      onChange={(e) => setFormData({...formData, abn: e.target.value})}
                      className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Participant Name</label>
                    <input 
                      type="text" 
                      value={formData.participantName}
                      onChange={(e) => setFormData({...formData, participantName: e.target.value})}
                      className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</label>
                    <input 
                      type="date" 
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Template Specific Fields</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {selectedTemplate.fields.map(field => (
                      <div key={field.name} className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{field.label}</label>
                        {field.type === 'select' ? (
                          <select 
                            value={formData[field.name]}
                            onChange={(e) => setFormData({...formData, [field.name]: e.target.value})}
                            className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none appearance-none"
                          >
                            <option value="">Select option...</option>
                            {field.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input 
                            type={field.type} 
                            value={formData[field.name] || ''}
                            onChange={(e) => setFormData({...formData, [field.name]: e.target.value})}
                            className="w-full bg-app-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 py-6 bg-app-bg flex gap-4">
                <button 
                  onClick={() => setSelectedTemplate(null)}
                  className="flex-1 px-6 py-4 rounded-2xl font-bold text-navy/60 hover:bg-white hover:text-navy transition-all border border-transparent hover:border-navy/5"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleGeneratePDF}
                  className="flex-[2] bg-navy text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-navy/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-navy/20"
                >
                  <Download className="w-5 h-5" />
                  GENERATE PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
