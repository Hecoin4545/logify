import { useLogContext } from '../context/LogContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, LabelList } from 'recharts';

const DIFFICULTY_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#ef4444'
};

const PreviewCard = () => {
  const { logData, theme } = useLogContext();
  
  const totalProblems = logData.activities.reduce((acc, act) => acc + (parseFloat(act.problems) || 0), 0);
  const totalHours = logData.activities.reduce((acc, act) => acc + (parseFloat(act.time) || 0), 0);

  // Coding time excludes non-coding platforms (Classes, Reading, Other)
  const NON_CODING_PLATFORMS = ['Classes', 'Reading', 'Other'];
  const codingHours = logData.activities
    .filter(act => !NON_CODING_PLATFORMS.includes(act.platform))
    .reduce((acc, act) => acc + (parseFloat(act.time) || 0), 0);
  const platformsUsed = new Set(logData.activities.map(a => a.platform)).size;
  
  // Calculate avg difficulty for numeric ratings (CF/CC)
  const numericRated = logData.activities.filter(a => typeof a.rating === 'number' && a.rating > 0);
  let avgRating = 0;
  if (numericRated.length > 0) {
    avgRating = Math.round(numericRated.reduce((acc, act) => acc + act.rating, 0) / numericRated.length);
  }

  // Calculate MVP (most time + problems)
  const mvp = logData.activities.length > 0
    ? logData.activities.reduce((prev, current) =>
        ((parseFloat(prev.time) || 0) + (parseFloat(prev.problems) || 0)) >=
        ((parseFloat(current.time) || 0) + (parseFloat(current.problems) || 0)) ? prev : current
      )
    : null;

  // Auto-calculate productivity based on real data
  const productivityScore = logData.dailyGoal > 0
    ? Math.min(Math.round((totalProblems / logData.dailyGoal) * 100), 100)
    : 0;

  // Group data by platform for charts
  const platformGroup = logData.activities.reduce((acc, act) => {
    if (!acc[act.platform]) {
      acc[act.platform] = { time: 0, problems: 0, color: act.color };
    }
    acc[act.platform].time += parseFloat(act.time) || 0;
    acc[act.platform].problems += parseFloat(act.problems) || 0;
    return acc;
  }, {});

  const pieData = Object.keys(platformGroup).map(key => ({
    name: key,
    value: platformGroup[key].problems || platformGroup[key].time || 1,
    color: platformGroup[key].color
  }));

  const barData = Object.keys(platformGroup).map(key => ({
    name: key,
    time: platformGroup[key].time,
    color: platformGroup[key].color
  }));

  // Productivity Gauge
  const gaugeData = [
    { name: 'Score', value: productivityScore || 1, color: productivityScore > 80 ? '#10b981' : productivityScore > 50 ? '#f59e0b' : '#ef4444' },
    { name: 'Remaining', value: Math.max(100 - productivityScore, 1), color: 'rgba(255,255,255,0.08)' }
  ];

  let productivityLabel = 'Low';
  if (productivityScore > 80) productivityLabel = 'High';
  else if (productivityScore > 50) productivityLabel = 'Medium';

  const hasActivities = logData.activities.length > 0;

  // Background style — custom image or theme class
  const bgStyle = theme.customBg
    ? { backgroundImage: `url(${theme.customBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : {};

  return (
    <div
      className={`w-[1600px] h-[900px] ${theme.customBg ? '' : theme.background} p-12 flex flex-col relative overflow-hidden font-sans border ${theme.border} text-white shadow-2xl transition-all duration-300`}
      style={bgStyle}
    >
      {/* Dark overlay when custom bg is used */}
      {theme.customBg && (
        <div className="absolute inset-0 bg-black/70 z-0" />
      )}

      {/* Glow Effects */}
      {!theme.customBg && (
        <>
          <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[150px] pointer-events-none" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[150px] pointer-events-none" />
        </>
      )}
      
      {/* Header */}
      <header className="flex justify-between items-end mb-10 relative z-10 w-full border-b pb-8 border-white/10">
        <div>
          <h1 className="text-6xl font-extrabold tracking-tight mb-2">
            {logData.dayNumber ? `DAY ${logData.dayNumber}` : 'LOGIFY'}
          </h1>
          <p className="text-2xl text-white/60 font-medium tracking-wide">{logData.date}</p>
        </div>
        <div className="text-right">
          {logData.quote && (
            <p className="text-2xl text-white italic max-w-lg font-medium border-l-4 border-primary pl-4">"{logData.quote}"</p>
          )}
        </div>
      </header>

      {/* Main Content Split */}
      <div className="flex-1 flex gap-10 relative z-10 w-full h-[650px]">
        
        {/* Left Column: Performance Score */}
        <div className="w-[450px] flex flex-col gap-4 overflow-hidden">
          <div className={`${theme.cardBg} ${theme.border} border rounded-3xl p-6 shadow-xl flex-1 flex flex-col justify-between relative overflow-hidden`}>
            
            {/* Daily Goal Ring Background */}
            {totalProblems > 0 && (
              <div className="absolute top-[-40px] right-[-40px] opacity-10 pointer-events-none">
                <svg width="200" height="200" viewBox="0 0 100 100" className="transform -rotate-90">
                  <circle cx="50" cy="50" r="45" fill="transparent" stroke="white" strokeWidth="10" />
                  <circle cx="50" cy="50" r="45" fill="transparent" stroke="#3b82f6" strokeWidth="10" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * Math.min(totalProblems / logData.dailyGoal, 1))} />
                </svg>
              </div>
            )}

            <div className="text-center mb-3 relative z-10">
              <h2 className="text-2xl font-bold text-white/90 tracking-wide uppercase mb-4">Performance Score</h2>
            </div>
            
            <div className="space-y-3 relative z-10">
              {totalProblems > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Daily Goal</span>
                  <span className="text-2xl font-bold text-blue-400">{totalProblems} / {logData.dailyGoal}</span>
                </div>
              )}
              {totalProblems > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Problems Solved</span>
                  <span className="text-2xl font-bold">{totalProblems}</span>
                </div>
              )}
              {codingHours > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Coding Time</span>
                  <span className="text-2xl font-bold">{codingHours}h</span>
                </div>
              )}
              {(totalHours - codingHours) > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Learning Time</span>
                  <span className="text-2xl font-bold">{totalHours - codingHours}h</span>
                </div>
              )}
              {avgRating > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Avg Rating</span>
                  <span className="text-2xl font-bold flex items-center gap-2">
                    {avgRating} <span className="text-yellow-500">★</span>
                  </span>
                </div>
              )}
              {platformsUsed > 0 && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Platforms</span>
                  <span className="text-2xl font-bold">{platformsUsed}</span>
                </div>
              )}
              {mvp && (
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-lg text-white/60">Today's MVP</span>
                  <span className="text-xl font-bold flex items-center gap-2">
                    {mvp.icon} {mvp.platform}
                  </span>
                </div>
              )}
            </div>

            {logData.streak > 0 && (
              <div className="mt-auto pt-3 bg-white/5 rounded-2xl p-4 text-center border border-white/10 shrink-0">
                <span className="text-sm text-white/60 uppercase tracking-widest font-semibold block mb-1">Consistency Streak</span>
                <span className="text-3xl font-extrabold flex items-center justify-center gap-2">
                  <span className="text-orange-500">🔥</span> {logData.streak} Days
                </span>
              </div>
            )}

            {!hasActivities && (
              <div className="flex-1 flex items-center justify-center text-white/20 text-2xl font-medium">
                Add activities to see stats
              </div>
            )}
          </div>
        </div>

        {/* Center & Right Column: Charts and Activities */}
        <div className="flex-1 flex flex-col gap-6 w-full">
          {/* Top Row: Charts */}
          {hasActivities && (
            <div className="flex gap-6 h-[260px]">
              {/* Pie Chart */}
              <div className={`${theme.cardBg} ${theme.border} border rounded-3xl p-6 flex-1 shadow-xl flex flex-col`}>
                <h3 className="text-lg font-semibold text-white/80 mb-2">Distribution</h3>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" isAnimationActive={false}>
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Bar Chart */}
              <div className={`${theme.cardBg} ${theme.border} border rounded-3xl p-6 flex-[1.5] shadow-xl flex flex-col`}>
                <h3 className="text-lg font-semibold text-white/80 mb-2">Time Invested (Hours)</h3>
                <div className="flex-1 w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 14 }} width={100} />
                      <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '12px' }} />
                      <Bar dataKey="time" radius={[0, 8, 8, 0]} barSize={20} isAnimationActive={false}>
                        {barData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                        <LabelList dataKey="time" position="right" fill="#fff" fontSize={14} fontWeight={600} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Productivity Gauge */}
              {totalProblems > 0 && (
                <div className={`${theme.cardBg} ${theme.border} border rounded-3xl p-6 flex-1 shadow-xl flex flex-col justify-between relative`}>
                  <h3 className="text-lg font-semibold text-white/80 mb-2">Productivity</h3>
                  <div className="flex-1 w-full relative mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={gaugeData}
                          cx="50%"
                          cy="100%"
                          startAngle={180}
                          endAngle={0}
                          innerRadius={65}
                          outerRadius={85}
                          paddingAngle={0}
                          dataKey="value"
                          isAnimationActive={false}
                          stroke="none"
                        >
                          {gaugeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute bottom-2 left-0 w-full text-center">
                      <span className="text-3xl font-black text-white">{productivityScore}%</span>
                      <span className="block text-sm text-white/50 font-bold uppercase tracking-widest mt-1">{productivityLabel}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Row: Activity Cards */}
          {hasActivities && (
            <div className="flex-1 flex flex-col bg-white/5 rounded-3xl p-6 border border-white/5 overflow-hidden">
              <h3 className="text-2xl font-bold text-white mb-6">Activity Timeline</h3>
              <div className="grid grid-cols-2 gap-4 flex-1">
                {logData.activities.slice(0, 4).map((act, i) => (
                  <div key={i} className={`${theme.cardBg} ${theme.border} border rounded-2xl p-5 flex items-start gap-5 hover:border-white/20 transition-all`}>
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-white/10 shrink-0 bg-white/5">
                      {act.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="text-xl font-bold truncate" style={{ color: act.color }}>{act.platform}</h4>
                        <span className="bg-white/10 px-3 py-1 rounded-full text-sm font-medium shrink-0 ml-2">{act.time}h</span>
                      </div>
                      {act.description && (
                        <p className="text-white/80 text-base mb-2 truncate">{act.description}</p>
                      )}
                      <div className="flex gap-2 flex-wrap">
                        {act.problems > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs bg-white/5 px-2 py-1 rounded-lg border border-white/10">
                            <span className="text-green-400 font-bold">{act.problems}</span> solved
                          </span>
                        )}
                        {/* Numeric rating (CF/CC) */}
                        {typeof act.rating === 'number' && act.rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs bg-white/5 px-2 py-1 rounded-lg border border-white/10">
                            ★ <span className="text-yellow-400 font-bold">{act.rating}</span>
                          </span>
                        )}
                        {/* Difficulty tag (LC) */}
                        {typeof act.rating === 'string' && ['Easy', 'Medium', 'Hard'].includes(act.rating) && (
                          <span
                            className="inline-flex items-center text-xs px-2 py-1 rounded-lg border font-bold"
                            style={{ color: DIFFICULTY_COLORS[act.rating], borderColor: DIFFICULTY_COLORS[act.rating] + '40' }}
                          >
                            {act.rating}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {/* Show "+N more" badge when activities exceed 4 */}
                {logData.activities.length > 4 && (
                  <div className={`${theme.cardBg} ${theme.border} border rounded-2xl p-5 flex items-center justify-center col-span-2`}>
                    <span className="text-xl font-bold text-white/50">
                      +{logData.activities.length - 4} more {logData.activities.length - 4 === 1 ? 'activity' : 'activities'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!hasActivities && (
            <div className="flex-1 flex items-center justify-center text-white/15 text-3xl font-medium">
              Your progress card will appear here
            </div>
          )}
        </div>
      </div>
      
      {/* Footer / Watermark */}
      <div className="absolute bottom-6 right-10 flex items-center gap-3 opacity-60 z-10">
        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
          <span className="font-bold text-black">L</span>
        </div>
        <span className="text-lg font-bold tracking-widest">LOGIFY</span>
      </div>
    </div>
  );
};

export default PreviewCard;
