import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Newspaper, 
  Filter, 
  Search, 
  Calendar, 
  ArrowRight,
  Info,
  ShieldCheck,
  ChevronRight,
  Bell,
  RefreshCcw,
  Sparkles,
  Loader2
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { saveNewsCache, getNewsCache } from '../services/db';
import { NewsItem, NewsCache, AINewsItem } from '../types';

export function NewsView() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  
  const [filter, setFilter] = useState<'All' | 'NDIA' | 'NDIS Commission' | 'Federal Government' | 'Industry'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Initialize Gemini
  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), []);

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    setIsLoading(true);
    try {
      const cache = await getNewsCache();
      if (cache) {
        const items = cache.items.map((item, idx) => ({
          id: `ai-${idx}`,
          headline: item.headline,
          date: item.date,
          source: item.source,
          summary: item.summary,
          businessImpact: item.impact,
          isRead: true
        }));
        setNewsItems(items);
        setLastUpdated(cache.updatedAt);

        // Check if 24 hours have passed
        const lastDate = new Date(cache.updatedAt);
        const now = new Date();
        const diffHours = (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60);
        
        if (diffHours >= 24) {
          handleRefresh();
        }
      } else {
        // No cache, fetch for the first time
        handleRefresh();
      }
    } catch (error) {
      console.error("Error loading news:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Search for the latest NDIS policy changes, NDIA announcements, NDIS Commission updates, NDIS pricing reviews, and Australian disability services regulatory news from the past 7 days. Return exactly 5 news items.",
        config: {
          systemInstruction: "You are a professional NDIS compliance researcher. Search for the latest news and format your response as a JSON array of news items.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                date: { type: Type.STRING },
                source: { type: Type.STRING },
                summary: { type: Type.STRING },
                impact: { type: Type.STRING, description: "What this means for NDIS providers specifically." }
              },
              required: ["headline", "date", "source", "summary", "impact"]
            }
          },
          tools: [{ googleSearch: {} }]
        }
      });

      const rawJson = response.text;
      const scrapedItems: AINewsItem[] = JSON.parse(rawJson);
      
      const newCache: NewsCache = {
        items: scrapedItems,
        updatedAt: new Date().toISOString()
      };

      await saveNewsCache(newCache);
      
      const items = scrapedItems.map((item, idx) => ({
        id: `ai-${Date.now()}-${idx}`,
        headline: item.headline,
        date: item.date,
        source: item.source,
        summary: item.summary,
        businessImpact: item.impact,
        isRead: false
      }));

      setNewsItems(items);
      setLastUpdated(newCache.updatedAt);
    } catch (error) {
      console.error("AI Refresh failed:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredNews = newsItems.filter(item => {
    const matchesFilter = filter === 'All' || item.source.toLowerCase().includes(filter.toLowerCase());
    const matchesSearch = item.headline.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getSourceStyles = (source: string) => {
    const s = source.toLowerCase();
    if (s.includes('ndia')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (s.includes('commission')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (s.includes('government')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (s.includes('industry')) return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">NDIS Intelligence Hub</h2>
            <div className="bg-gold/10 text-gold px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border border-gold/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Feed
            </div>
          </div>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            Real-time regulatory & sector updates
          </p>
        </div>

        <div className="flex items-center gap-4">
           {lastUpdated && (
             <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Last Intelligence Sync</p>
                <p className="text-[10px] font-bold text-navy/60">{new Date(lastUpdated).toLocaleString()}</p>
             </div>
           )}
           <button 
             onClick={handleRefresh}
             disabled={isRefreshing}
             className="flex items-center gap-2 bg-white border border-navy/10 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-navy hover:bg-app-bg transition-all disabled:opacity-50"
           >
              {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
              Refresh News
           </button>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/20" />
              <input 
                type="text" 
                placeholder="Search announcements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-navy/5 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-navy focus:ring-2 focus:ring-gold outline-none w-64 shadow-sm"
              />
           </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {['All', 'NDIA', 'NDIS Commission', 'Federal Government', 'Industry'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s as any)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
              filter === s 
                ? 'bg-navy text-white border-navy shadow-lg shadow-navy/20' 
                : 'bg-white text-navy/40 border-navy/5 hover:border-navy/20'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded-[2rem] border border-navy/5 p-8 h-[300px] animate-pulse">
               <div className="flex justify-between mb-4">
                  <div className="w-20 h-4 bg-navy/5 rounded-full" />
                  <div className="w-24 h-4 bg-navy/5 rounded-full" />
               </div>
               <div className="w-full h-8 bg-navy/5 rounded-xl mb-4" />
               <div className="w-3/4 h-4 bg-navy/5 rounded-full mb-6" />
               <div className="w-full h-24 bg-navy/5 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredNews.map((item, idx) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-[2rem] border border-navy/5 p-8 flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-navy/5 transition-all group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getSourceStyles(item.source)}`}>
                      {item.source}
                    </span>
                    <div className="flex items-center gap-2 text-navy/30">
                      {!item.isRead && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                      <span className="text-[10px] font-bold">{item.date}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-navy leading-tight mb-4 group-hover:text-gold transition-colors">
                    {item.headline}
                  </h3>

                  <p className="text-sm text-navy/60 leading-relaxed mb-6 font-medium">
                    {item.summary}
                  </p>

                  <div className="bg-app-bg/50 border border-navy/5 rounded-2xl p-5 mb-6">
                     <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck className="w-4 h-4 text-navy/40" />
                        <span className="text-[10px] font-black text-navy uppercase tracking-widest">Business Impact Analysis</span>
                     </div>
                     <p className="text-xs text-navy/80 font-bold leading-relaxed">
                        {item.businessImpact}
                     </p>
                  </div>
                </div>

                <button className="flex items-center gap-2 text-[10px] font-black text-navy uppercase tracking-widest self-start mt-auto group/btn">
                  Read Full Announcement
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!isLoading && filteredNews.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-navy/10">
           <Newspaper className="w-12 h-12 text-navy/10 mb-4" />
           <p className="text-navy/40 font-bold uppercase tracking-widest text-sm text-center">
             No matching NDIS updates found.<br/>
             <span className="text-[10px] opacity-60">Try adjusting your search or refresh the intelligence feed.</span>
           </p>
        </div>
      )}

      {/* Beta Notice */}
      <div className="bg-navy text-white/60 p-6 rounded-[2rem] flex flex-col md:flex-row items-center gap-4 justify-between border border-white/10">
         <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
               <Bell className="w-6 h-6 text-gold" />
            </div>
            <div>
               <p className="text-xs font-black text-white uppercase tracking-widest">AI Intelligence Feed v2.0</p>
               <p className="text-[10px] font-medium max-w-lg">
                 This system uses Gemini 3 with live Google Search grounding to scrape and summarise NDIS announcements. 
                 Results are cached for 24 hours to ensure performance and cost efficiency.
               </p>
            </div>
         </div>
         <button className="px-6 py-2 bg-gold text-navy rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform">
            Configure Notifications
         </button>
      </div>
    </div>
  );
}
