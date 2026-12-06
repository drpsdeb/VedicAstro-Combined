// ============================================================================
// 🔮 AI READING ACTION TOOLBAR (COPY, CLOUD SAVE & HISTORY)
// ============================================================================
import React, { useState, useEffect } from 'react';
import { Copy, Check, Cloud, Bookmark, History, Sparkles, Loader2 } from 'lucide-react';
import { copyReadingToClipboard, saveAiReading, getSavedAiReadings, generateProfileId } from '../utils/aiReadingService.js';
import AiReadingHistoryModal from './AiReadingHistoryModal.jsx';

export default function AiReadingToolbar({
  text = '',
  title = 'AI Consultation Reading',
  profile = null,
  type = 'general',
  dasaContext = '',
  gocharContext = '',
  metadata = {},
  onRestore = null,
  compact = false,
  className = ''
}) {
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyCount, setHistoryCount] = useState(() => {
    const fallbackId = generateProfileId(profile);
    try {
      const storageKey = `astro_ai_readings_${fallbackId}`;
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const list = JSON.parse(raw) || [];
        if (Array.isArray(list) && list.length > 0) return list.length;
      }
      const globalRaw = localStorage.getItem('astro_ai_readings_all');
      if (globalRaw) {
        const list = JSON.parse(globalRaw) || [];
        if (Array.isArray(list) && list.length > 0) return list.length;
      }
    } catch (e) {
      // Ignore parse issues and fall back to zero.
    }
    return 0;
  });

  const profileId = generateProfileId(profile);

  // Sync count of saved readings for this profile
  const fetchCount = async () => {
    try {
      const list = await getSavedAiReadings({ profileId });
      setHistoryCount(list?.length || 0);
    } catch (e) {
      // Ignore count fetch errors
    }
  };

  useEffect(() => {
    fetchCount();

    const handleSaved = (e) => {
      if (!profileId || e.detail?.profileId === profileId) {
        fetchCount();
      }
    };
    const handleDeleted = (e) => {
      if (!profileId || e.detail?.profileId === profileId) {
        fetchCount();
      }
    };
    const handleStorage = () => fetchCount();

    window.addEventListener('astro_ai_reading_saved', handleSaved);
    window.addEventListener('astro_ai_reading_deleted', handleDeleted);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('astro_ai_reading_saved', handleSaved);
      window.removeEventListener('astro_ai_reading_deleted', handleDeleted);
      window.removeEventListener('storage', handleStorage);
    };
  }, [profileId]);

  useEffect(() => {
    setSaved(false);
  }, [profileId, type, title, text]);

  if (!text || !text.trim()) {
    // If no active reading text, still offer the History button if past readings exist!
    if (historyCount > 0) {
      return (
        <div className={`flex items-center justify-end gap-2 ${className}`}>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-250 rounded-lg shadow-2xs transition-all"
            title="Browse past AI interpretations for this profile"
          >
            <History size={12} className="text-amber-700" />
            <span>Past Readings ({historyCount})</span>
          </button>
          
          <AiReadingHistoryModal
            isOpen={historyOpen}
            onClose={() => setHistoryOpen(false)}
            profile={profile}
            filterType={type}
            onSelectReading={onRestore}
          />
        </div>
      );
    }
    return null;
  }

  const handleCopy = async () => {
    const success = await copyReadingToClipboard({
      title,
      text,
      profile,
      dasaContext,
      gocharContext,
      metadata
    });
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = async () => {
    if (isSaving || saved) return;
    setIsSaving(true);
    try {
      const res = await saveAiReading({
        profile,
        type,
        title,
        text,
        dasaContext,
        gocharContext,
        metadata
      });
      if (res.success) {
        setSaved(true);
      }
    } catch (err) {
      console.error('Error saving AI reading:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className={`flex items-center flex-wrap gap-1.5 ${compact ? 'text-[10px]' : 'text-xs'} ${className}`}>
        {/* COPY BUTTON */}
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-2.5 py-1 font-bold rounded-lg border transition-all shadow-2xs cursor-pointer ${
            copied
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-250 hover:border-slate-350'
          }`}
          title="Copy formatted reading with astrological metadata to clipboard"
        >
          {copied ? (
            <>
              <Check size={compact ? 11 : 13} className="text-emerald-600 animate-in zoom-in" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={compact ? 11 : 13} className="text-slate-600" />
              <span>Copy</span>
            </>
          )}
        </button>

        {/* SAVE TO PROFILE / FIREBASE BUTTON */}
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || saved}
          className={`flex items-center gap-1.5 px-2.5 py-1 font-bold rounded-lg border transition-all shadow-2xs cursor-pointer ${
            saved
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 cursor-not-allowed'
              : 'bg-amber-50/80 hover:bg-amber-100/90 text-amber-900 border-amber-250 hover:border-amber-350'
          }`}
          title="Save reading to profile archive (LocalStorage & Firebase Cloud)"
        >
          {isSaving ? (
            <>
              <Loader2 size={compact ? 11 : 13} className="animate-spin text-amber-700" />
              <span>Saving...</span>
            </>
          ) : saved ? (
            <>
              <Check size={compact ? 11 : 13} className="text-emerald-600 animate-in zoom-in" />
              <span>Saved to Profile!</span>
            </>
          ) : (
            <>
              <Cloud size={compact ? 11 : 13} className="text-amber-700" />
              <span>Save to Profile</span>
            </>
          )}
        </button>

        {/* READING HISTORY DRAWER TRIGGER */}
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="flex items-center gap-1.5 px-2 py-1 font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-2xs transition-all cursor-pointer"
          title="View saved consultation history for this profile"
        >
          <History size={compact ? 11 : 13} className="text-slate-500" />
          <span>History{historyCount > 0 ? ` (${historyCount})` : ''}</span>
        </button>
      </div>

      {/* MODAL */}
      <AiReadingHistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        profile={profile}
        filterType={type}
        onSelectReading={onRestore}
      />
    </>
  );
}
