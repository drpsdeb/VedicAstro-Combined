// ============================================================================
// 📜 AI READING HISTORY & CONSULTATION ARCHIVE MODAL
// ============================================================================
import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Trash2, Calendar, Clock, Star, Sparkles, BookOpen, Search, ArrowUpRight } from 'lucide-react';
import { getSavedAiReadings, deleteSavedAiReading, copyReadingToClipboard, generateProfileId } from '../utils/aiReadingService.js';

export default function AiReadingHistoryModal({
  isOpen,
  onClose,
  profile,
  filterType = null,
  onSelectReading = null
}) {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(filterType || 'all');
  const [copiedId, setCopiedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const profileId = generateProfileId(profile);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getSavedAiReadings({ profileId });
      setReadings(data || []);
      if (data && data.length > 0 && !expandedId) {
        setExpandedId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load readings history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen, profileId]);

  if (!isOpen) return null;

  const handleCopy = async (item) => {
    const success = await copyReadingToClipboard({
      title: item.title,
      text: item.text,
      profile,
      dasaContext: item.dasaContext,
      gocharContext: item.gocharContext,
      metadata: item.metadata
    });
    if (success) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDelete = async (readingId) => {
    if (!window.confirm('Are you sure you want to delete this saved AI reading?')) return;
    await deleteSavedAiReading({ profileId, readingId });
    setReadings(prev => prev.filter(r => r.id !== readingId));
    if (expandedId === readingId) {
      setExpandedId(null);
    }
  };

  const filteredReadings = readings.filter(r => {
    if (activeTab !== 'all' && r.type !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.text && r.text.toLowerCase().includes(q)) ||
        (r.dasaContext && r.dasaContext.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const categories = [
    { id: 'all', label: 'All Readings' },
    { id: 'varshfal', label: 'Varshfal' },
    { id: 'medical', label: 'Medical Astro' },
    { id: 'homeopathy', label: 'Homeopathy' },
    { id: 'western', label: 'Western' },
    { id: 'match', label: 'Matchmaking' },
    { id: 'kp', label: 'KP Astrology' },
    { id: 'prashna', label: 'Prashna' },
    { id: 'insight', label: 'Daily / Mantras' },
    { id: 'general', label: 'Chart Elements' }
  ];

  return (
    <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-amber-200 shadow-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden text-slate-800"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-amber-100 bg-gradient-to-r from-amber-50/70 via-white to-amber-50/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-300 flex items-center justify-center text-amber-700">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-black text-lg text-slate-900 leading-none">
                  AI Consultation & Reading History
                </h2>
                <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                  {readings.length} Saved
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Profile: <strong className="text-amber-900">{profile?.name || 'Native'}</strong> • Stored safely across Local & Firebase Cloud
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Scrollable category tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
            {categories.map(cat => {
              const count = cat.id === 'all' ? readings.length : readings.filter(r => r.type === cat.id).length;
              if (cat.id !== 'all' && count === 0) return null;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === cat.id
                      ? 'bg-amber-700 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                    activeTab === cat.id ? 'bg-amber-800 text-amber-100' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-60 shrink-0">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search past readings..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500 shadow-2xs"
            />
          </div>
        </div>

        {/* Body content: Split list / detail view */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Left Column: List of saved items */}
          <div className="md:col-span-5 border-r border-slate-200 overflow-y-auto p-3 space-y-2 bg-[#fcfbfa]">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 text-amber-700 text-xs">
                <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                Loading consultation history...
              </div>
            ) : filteredReadings.length === 0 ? (
              <div className="text-center py-12 px-4 text-slate-400 text-xs italic">
                {searchQuery ? 'No matching readings found for your search.' : 'No saved AI readings yet. Click "Save to Profile" on any AI screen to archive readings here.'}
              </div>
            ) : (
              filteredReadings.map(item => {
                const isSelected = expandedId === item.id;
                const dateStr = item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown date';
                return (
                  <div
                    key={item.id}
                    onClick={() => setExpandedId(item.id)}
                    className={`p-3 rounded-2xl border transition cursor-pointer text-left ${
                      isSelected
                        ? 'bg-amber-50/90 border-amber-300 shadow-xs ring-1 ring-amber-300'
                        : 'bg-white border-slate-200 hover:border-amber-200 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {item.type}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Calendar size={11} /> {dateStr}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-xs text-slate-900 line-clamp-1">
                      {item.title}
                    </h4>

                    {item.dasaContext && (
                      <div className="text-[10px] text-amber-800 font-medium truncate mt-0.5">
                        ⏳ {item.dasaContext}
                      </div>
                    )}

                    <p className="text-[11px] text-slate-500 font-serif line-clamp-2 mt-1 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Full reading display */}
          <div className="md:col-span-7 flex flex-col h-full bg-white overflow-hidden">
            {(() => {
              const selectedItem = readings.find(r => r.id === expandedId);
              if (!selectedItem) {
                return (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 text-xs italic">
                    <Sparkles size={32} className="mb-2 opacity-30 text-amber-600" />
                    Select a reading from the left list to review or export it.
                  </div>
                );
              }

              const formattedDate = selectedItem.createdAt
                ? new Date(selectedItem.createdAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })
                : 'N/A';

              return (
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                  {/* Reading Details Bar */}
                  <div className="p-4 border-b border-slate-150 bg-slate-50/60 flex items-center justify-between gap-3 shrink-0">
                    <div>
                      <h3 className="font-serif font-black text-sm text-slate-900">
                        {selectedItem.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-medium mt-0.5">
                        <span className="flex items-center gap-1"><Clock size={11} /> {formattedDate}</span>
                        {selectedItem.dasaContext && (
                          <span className="text-amber-800 font-bold">⏳ Dasa: {selectedItem.dasaContext}</span>
                        )}
                        {selectedItem.gocharContext && (
                          <span className="text-purple-800 font-bold">🪐 {selectedItem.gocharContext}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Copy */}
                      <button
                        onClick={() => handleCopy(selectedItem)}
                        className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg shadow-2xs flex items-center gap-1 transition"
                        title="Copy to clipboard"
                      >
                        {copiedId === selectedItem.id ? (
                          <>
                            <Check size={12} className="text-emerald-600" />
                            <span className="text-emerald-700">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      {/* Optional restore into screen */}
                      {onSelectReading && (
                        <button
                          onClick={() => {
                            onSelectReading(selectedItem);
                            onClose();
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-250 rounded-lg shadow-2xs flex items-center gap-1 transition"
                          title="Restore into this view"
                        >
                          <ArrowUpRight size={12} />
                          <span>Load</span>
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(selectedItem.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete reading"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Text Container */}
                  <div className="flex-1 p-5 overflow-y-auto text-slate-800 font-serif leading-relaxed text-xs sm:text-sm whitespace-pre-wrap select-text selection:bg-amber-200">
                    {selectedItem.text}
                  </div>
                </div>
              );
            })()}
          </div>

        </div>

      </div>
    </div>
  );
}
