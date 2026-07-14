import { useState, useRef, useEffect } from 'react';
import { useLogContext } from '../context/LogContext';
import { Download, Plus, Trash2, GripVertical, Image as ImageIcon } from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { Reorder } from 'framer-motion';
import PreviewCard from '../components/PreviewCard';

const PLATFORM_COLORS = {
  Codeforces: '#1d4ed8',
  Leetcode: '#f59e0b',
  CodeChef: '#78350f',
  Development: '#8b5cf6',
  Projects: '#8b5cf6',
  Classes: '#0ea5e9',
  'AI ML': '#ec4899',
  Reading: '#10b981',
  Other: '#6b7280'
};

const PLATFORM_ICONS = {
  Codeforces: '🏆',
  Leetcode: '💻',
  CodeChef: '👨‍🍳',
  Development: '🚀',
  Projects: '🚀',
  Classes: '🎓',
  'AI ML': '🤖',
  Reading: '📚',
  Other: '📝'
};

// Platforms that are "time-only" (no problems/rating fields)
const TIME_ONLY_PLATFORMS = ['Development', 'Projects', 'Classes', 'AI ML', 'Reading', 'Other'];

// Platforms that use a difficulty dropdown instead of numeric rating
const DIFFICULTY_DROPDOWN_PLATFORMS = ['Leetcode'];

const Dashboard = () => {
  const { logData, setLogData, theme, setTheme } = useLogContext();
  const previewRef = useRef(null);
  const containerRef = useRef(null);
  const bgInputRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 60;
        const containerHeight = containerRef.current.clientHeight - 60;
        const scaleX = containerWidth / 1600;
        const scaleY = containerHeight / 900;
        setScale(Math.min(scaleX, scaleY, 1));
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleActivityChange = (id, field, value) => {
    setLogData(prev => ({
      ...prev,
      activities: prev.activities.map(act => {
        if (act.id === id) {
          const updated = { ...act, [field]: value };
          if (field === 'platform') {
            updated.color = PLATFORM_COLORS[value] || PLATFORM_COLORS.Other;
            updated.icon = PLATFORM_ICONS[value] || PLATFORM_ICONS.Other;
            // Reset fields that don't apply to the new platform
            if (TIME_ONLY_PLATFORMS.includes(value)) {
              updated.problems = 0;
              updated.rating = '';
            }
            if (DIFFICULTY_DROPDOWN_PLATFORMS.includes(value)) {
              updated.rating = 'Medium'; // default dropdown value
            }
          }
          return updated;
        }
        return act;
      })
    }));
  };

  const removeActivity = (id) => {
    setLogData(prev => ({
      ...prev,
      activities: prev.activities.filter(act => act.id !== id)
    }));
  };

  const addActivity = () => {
    const newAct = {
      id: Math.random().toString(36).substr(2, 9),
      platform: 'Codeforces',
      description: '',
      problems: 0,
      rating: 0,
      time: 0,
      color: PLATFORM_COLORS.Codeforces,
      icon: PLATFORM_ICONS.Codeforces
    };
    setLogData(prev => ({
      ...prev,
      activities: [...prev.activities, newAct]
    }));
  };

  const generateImageDataUrl = async () => {
    if (!previewRef.current) return null;
    try {
      const node = previewRef.current.firstChild;
      const dataUrl = await htmlToImage.toPng(node, { quality: 1, pixelRatio: 2 });
      return dataUrl;
    } catch (err) {
      console.error('Error generating image', err);
      return null;
    }
  };

  const handleDownload = async () => {
    const dataUrl = await generateImageDataUrl();
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `logify-day${logData.dayNumber || 'card'}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  const handlePostToX = async () => {
    const dataUrl = await generateImageDataUrl();
    if (dataUrl) {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        alert('Image copied to clipboard! Paste it into the X compose window.');
      } catch {
        handleDownload();
        alert('Image downloaded. Please upload it to X.');
      }
    }

    const platformsText = logData.activities
      .map(a => `✅ ${a.problems > 0 ? a.problems : a.time + 'hr'} ${a.platform}`)
      .join('\n');

    const tweetText = `Day ${logData.dayNumber} 🚀\n\n${platformsText}\n\n${logData.quote}\n\n#100DaysOfCode #Codeforces #Leetcode`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(twitterUrl, '_blank');
  };

  const handleBgUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setTheme(prev => ({ ...prev, customBg: ev.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearBg = () => {
    setTheme(prev => ({ ...prev, customBg: '' }));
    if (bgInputRef.current) bgInputRef.current.value = '';
  };

  // Render platform-specific fields for an activity
  const renderActivityFields = (activity) => {
    const platform = activity.platform;
    const isTimeOnly = TIME_ONLY_PLATFORMS.includes(platform);
    const isDifficultyDropdown = DIFFICULTY_DROPDOWN_PLATFORMS.includes(platform);

    return (
      <>
        {/* Description - always shown */}
        <div className="col-span-2">
          <input
            placeholder="Description (e.g. Solved Div 2)"
            value={activity.description}
            onChange={(e) => handleActivityChange(activity.id, 'description', e.target.value)}
            className="w-full bg-transparent border-b border-border/50 pb-1 text-sm text-foreground/80 focus:outline-none focus:border-primary"
          />
        </div>

        {/* Problems — only for competitive platforms */}
        {!isTimeOnly && (
          <div>
            <label className="text-[10px] text-foreground/50">Problems</label>
            <input
              type="number"
              placeholder="0"
              value={activity.problems}
              onChange={(e) => handleActivityChange(activity.id, 'problems', parseFloat(e.target.value) || 0)}
              className="w-full bg-transparent border-b border-border/50 pb-1 text-xs focus:outline-none focus:border-primary"
            />
          </div>
        )}

        {/* Time — always shown */}
        <div>
          <label className="text-[10px] text-foreground/50">Time (Hours)</label>
          <input
            type="number"
            placeholder="1.5"
            step="0.5"
            value={activity.time}
            onChange={(e) => handleActivityChange(activity.id, 'time', parseFloat(e.target.value) || 0)}
            className="w-full bg-transparent border-b border-border/50 pb-1 text-xs focus:outline-none focus:border-primary"
          />
        </div>

        {/* Rating — numeric for CF/CC, dropdown for LC */}
        {!isTimeOnly && isDifficultyDropdown && (
          <div>
            <label className="text-[10px] text-foreground/50">Difficulty</label>
            <select
              value={activity.rating || 'Medium'}
              onChange={(e) => handleActivityChange(activity.id, 'rating', e.target.value)}
              className="w-full bg-transparent border-b border-border/50 pb-1 text-xs focus:outline-none focus:border-primary"
            >
              <option value="Easy" className="bg-card">Easy</option>
              <option value="Medium" className="bg-card">Medium</option>
              <option value="Hard" className="bg-card">Hard</option>
            </select>
          </div>
        )}
        {!isTimeOnly && !isDifficultyDropdown && (
          <div>
            <label className="text-[10px] text-foreground/50">Avg Rating</label>
            <input
              type="number"
              placeholder="1200"
              value={activity.rating}
              onChange={(e) => handleActivityChange(activity.id, 'rating', parseFloat(e.target.value) || 0)}
              className="w-full bg-transparent border-b border-border/50 pb-1 text-xs focus:outline-none focus:border-primary"
            />
          </div>
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-[1800px] mx-auto p-4 md:p-6 grid lg:grid-cols-12 gap-8">

        {/* Editor Sidebar (Left) */}
        <div className="lg:col-span-4 h-[calc(100vh-6rem)] overflow-y-auto pr-2 custom-scrollbar space-y-6">

          {/* Activities — TOP */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Activities</h2>
              <button onClick={addActivity} className="text-primary hover:text-primary/80 flex items-center gap-1 text-sm font-medium">
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {logData.activities.length === 0 && (
              <p className="text-foreground/40 text-sm text-center py-8">
                No activities yet. Click <strong>+ Add</strong> to get started.
              </p>
            )}

            <Reorder.Group axis="y" values={logData.activities} onReorder={(newOrder) => setLogData({ ...logData, activities: newOrder })} className="space-y-4">
              {logData.activities.map((activity) => (
                <Reorder.Item key={activity.id} value={activity} className="bg-background/50 border border-border rounded-xl p-4 relative group cursor-grab active:cursor-grabbing">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="w-4 h-4 text-foreground/40" />
                  </div>
                  <button onClick={() => removeActivity(activity.id)} className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-3 pl-4">
                    <div>
                      <select
                        value={activity.platform}
                        onChange={(e) => handleActivityChange(activity.id, 'platform', e.target.value)}
                        className="w-full bg-transparent border-b border-border/50 pb-1 text-sm font-medium focus:outline-none focus:border-primary"
                      >
                        {Object.keys(PLATFORM_COLORS).map(p => (
                          <option key={p} value={p} className="bg-card">{p}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        placeholder="Icon"
                        value={activity.icon}
                        onChange={(e) => handleActivityChange(activity.id, 'icon', e.target.value)}
                        className="w-8 bg-transparent border-b border-border/50 pb-1 text-center text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        type="color"
                        value={activity.color}
                        onChange={(e) => handleActivityChange(activity.id, 'color', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                      />
                    </div>
                    {renderActivityFields(activity)}
                  </div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>

          {/* Header Details */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Header Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-foreground/60 mb-1">Day Number</label>
                <input
                  type="number"
                  value={logData.dayNumber}
                  onChange={(e) => setLogData({ ...logData, dayNumber: e.target.value })}
                  placeholder="e.g. 42"
                  className="w-full bg-background/50 border border-border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/60 mb-1">Date</label>
                <input
                  type="date"
                  value={logData.date}
                  onChange={(e) => setLogData({ ...logData, date: e.target.value })}
                  className="w-full bg-background/50 border border-border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs text-foreground/60 mb-1">Quote</label>
                <input
                  type="text"
                  value={logData.quote}
                  onChange={(e) => setLogData({ ...logData, quote: e.target.value })}
                  placeholder="Consistency > Motivation 💪"
                  className="w-full bg-background/50 border border-border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/60 mb-1">Daily Goal (Problems)</label>
                <input
                  type="number"
                  value={logData.dailyGoal}
                  onChange={(e) => setLogData({ ...logData, dailyGoal: parseInt(e.target.value) || 10 })}
                  className="w-full bg-background/50 border border-border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/60 mb-1">Streak (Days)</label>
                <input
                  type="number"
                  value={logData.streak}
                  onChange={(e) => setLogData({ ...logData, streak: parseInt(e.target.value) || 0 })}
                  className="w-full bg-background/50 border border-border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Custom Background */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary" /> Card Background
            </h2>
            <div className="space-y-3">
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                onChange={handleBgUpload}
                className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
              />
              {theme.customBg && (
                <div className="flex items-center gap-3">
                  <div className="w-20 h-12 rounded-lg overflow-hidden border border-border">
                    <img src={theme.customBg} alt="bg preview" className="w-full h-full object-cover" />
                  </div>
                  <button
                    onClick={clearBg}
                    className="text-xs text-red-400 hover:text-red-300 font-medium"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Preview Area (Right) */}
        <div className="lg:col-span-8 flex flex-col items-center justify-start bg-[#000000] rounded-3xl border border-border/50 relative overflow-x-hidden min-h-[500px]">
          {/* Action Bar */}
          <div className="absolute top-4 right-4 flex gap-3 z-20">
            <button onClick={handleDownload} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-sm font-medium transition-all">
              <Download className="w-4 h-4" /> PNG
            </button>
            <button onClick={handlePostToX} className="flex items-center gap-2 bg-white text-black hover:bg-white/90 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-white/10">
              Post to X
            </button>
          </div>

          <div className="absolute top-4 left-4 flex gap-2 z-20">
            <select
              className="bg-white/10 text-white border border-white/10 rounded-xl px-3 py-2 text-sm backdrop-blur-md outline-none focus:ring-2 focus:ring-white/50"
              value={theme.name}
              onChange={(e) => {
                const map = {
                  'Vercel Dark': { bg: 'bg-[#000000]', cardBg: 'bg-[#111111]', border: 'border-[#333333]' },
                  'Linear Gray': { bg: 'bg-[#18191B]', cardBg: 'bg-[#222325]', border: 'border-[#383A3E]' },
                  'Stripe Blur': { bg: 'bg-slate-900', cardBg: 'bg-white/5 backdrop-blur-2xl', border: 'border-white/10' }
                };
                const t = map[e.target.value];
                setTheme(prev => ({ ...prev, name: e.target.value, background: t.bg, cardBg: t.cardBg, border: t.border }));
              }}
            >
              <option value="Vercel Dark" className="text-black">Vercel Dark</option>
              <option value="Linear Gray" className="text-black">Linear Gray</option>
              <option value="Stripe Blur" className="text-black">Stripe Blur</option>
            </select>
          </div>

          {/* Dynamic Scale wrapper */}
          <div ref={containerRef} className="w-full h-full flex items-center justify-center pt-16 overflow-hidden">
            <div
              style={{
                width: `${1600 * scale}px`,
                height: `${900 * scale}px`,
              }}
              className="relative flex-shrink-0"
            >
              <div
                className="absolute top-0 left-0 origin-top-left"
                style={{ transform: `scale(${scale})` }}
                ref={previewRef}
              >
                <PreviewCard />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
