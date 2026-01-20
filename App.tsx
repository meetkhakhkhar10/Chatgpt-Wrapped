
import React, { useState, useRef } from 'react';
import { analyzeConversations } from './utils/parser';
import { WrappedStats } from './types';

const Hero = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none"></div>
    <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-[100px] pointer-events-none"></div>
    
    <div className="relative z-10 animate-float">
      <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter wrapped-gradient bg-clip-text text-transparent">
        WRAPPED
      </h1>
      <p className="text-2xl md:text-3xl font-bold mb-8 text-gray-300">Your AI Year in Review – 2026</p>
      <div className="flex flex-wrap justify-center gap-4">
        <span className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-semibold">1,000+ PROMPTS</span>
        <span className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-semibold">DEEP ANALYTICS</span>
        <span className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-semibold">PERSONALITY REVEALED</span>
      </div>
    </div>
  </div>
);

const Instructions = () => (
  <section className="py-20 px-4 max-w-5xl mx-auto">
    <h2 className="text-4xl font-black mb-12 text-center">How to get your data</h2>
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {[
        { step: 1, text: "Go to Settings → Data Controls" },
        { step: 2, text: "Click “Export Data” and confirm" },
        { step: 3, text: "Wait for the email from OpenAI" },
        { step: 4, text: "Extract the ZIP file locally" },
        { step: 5, text: "Upload conversations.json here" }
      ].map((item) => (
        <div key={item.step} className="wrapped-card p-6 flex flex-col items-center text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold mb-4">
            {item.step}
          </div>
          <p className="text-sm text-gray-300 font-medium">{item.text}</p>
        </div>
      ))}
    </div>
  </section>
);

const StatCard = ({ label, value, description, emoji }: any) => (
  <div className="wrapped-card p-8 flex flex-col justify-between hover:scale-105 transition-transform duration-300">
    <div>
      <div className="text-4xl mb-4">{emoji}</div>
      <p className="text-sm font-semibold text-emerald-400 uppercase tracking-widest mb-2">{label}</p>
      <h3 className="text-5xl font-black mb-2">{value}</h3>
    </div>
    <p className="text-gray-400 text-sm">{description}</p>
  </div>
);

export default function App() {
  const [data, setData] = useState<WrappedStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.name !== 'conversations.json') {
      setError("Please upload 'conversations.json' only.");
      return;
    }

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const stats = analyzeConversations(json);
        setData(stats);
        setLoading(false);
        setTimeout(() => {
          document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } catch (err) {
        setError("Failed to parse the file. Ensure it is a valid conversations.json.");
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-black min-h-screen text-white pb-32">
      {!data && (
        <>
          <Hero />
          <Instructions />
          
          <div className="flex flex-col items-center py-20 bg-gradient-to-b from-transparent to-emerald-900/20">
            <h2 className="text-4xl font-black mb-8">Ready to see your year?</h2>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer group relative overflow-hidden rounded-3xl p-[2px] w-full max-w-md"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-600 animate-pulse opacity-75 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative bg-black rounded-[22px] p-8 flex flex-col items-center">
                <div className="text-6xl mb-4">📂</div>
                <p className="text-xl font-bold mb-2">Drop your file or Click</p>
                <p className="text-sm text-gray-500">Only conversations.json</p>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".json"
            />
            {loading && <p className="mt-8 text-emerald-400 font-bold animate-pulse text-xl">Analyzing your conversations...</p>}
            {error && <p className="mt-8 text-red-500 font-bold">{error}</p>}
          </div>
        </>
      )}

      {data && (
        <div id="dashboard" className="pt-20 px-4 max-w-7xl mx-auto space-y-20">
          {/* Summary Section */}
          <section className="text-center">
            <h2 className="text-2xl font-bold text-emerald-400 mb-4 uppercase tracking-[0.3em]">The Verdict</h2>
            <h1 className="text-7xl md:text-9xl font-black mb-6 tracking-tighter">
              YOU'RE A<br/>
              <span className="wrapped-gradient bg-clip-text text-transparent">
                {data.personality.type.toUpperCase()}
              </span>
            </h1>
            <p className="text-3xl text-gray-300 max-w-2xl mx-auto font-medium">
              {data.personality.emoji} {data.personality.description}
            </p>
          </section>

          {/* Core Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              label="You Sent" 
              value={data.totalPrompts.toLocaleString()} 
              description="Total messages sent to AI" 
              emoji="💬"
            />
            <StatCard 
              label="Curiosity" 
              value={`${data.curiosityScore}/100`} 
              description="Your inquiry density score" 
              emoji="🧐"
            />
            <StatCard 
              label="Total Chats" 
              value={data.totalChats.toLocaleString()} 
              description="Total conversations started" 
              emoji="📑"
            />
            <StatCard 
              label="Word Count" 
              value={data.totalWords > 1000000 ? `${(data.totalWords / 1000000).toFixed(1)}M` : data.totalWords.toLocaleString()} 
              description="Words typed to the machine" 
              emoji="⌨️"
            />
          </div>

          {/* Time & Activity */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="wrapped-card p-10 bg-emerald-500/10 border-emerald-500/30">
              <h4 className="text-emerald-400 font-bold mb-8 uppercase tracking-widest text-sm">Activity Peak</h4>
              <div className="space-y-8">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Most Active Day</p>
                  <p className="text-4xl font-black">{data.mostActiveDay.date}</p>
                  <p className="text-emerald-400 font-bold">{data.mostActiveDay.count} prompts sent</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Busiest Day of Week</p>
                  <p className="text-4xl font-black">{data.busiestDayOfWeek}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Peak Hour</p>
                  <p className="text-4xl font-black">{data.peakHourRange}</p>
                </div>
              </div>
            </div>

            <div className="wrapped-card p-10 flex flex-col justify-center items-center text-center bg-blue-500/10 border-blue-500/30">
               <h4 className="text-blue-400 font-bold mb-8 uppercase tracking-widest text-sm">Day Walker Score</h4>
               <div className="relative w-48 h-48 mb-8">
                 <svg className="w-full h-full" viewBox="0 0 36 36">
                   <path className="text-white/10 stroke-current" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                   <path className="text-blue-400 stroke-current" strokeWidth="3" strokeDasharray={`${data.dayWalkerScore}, 100`} strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-black">{data.dayWalkerScore}%</span>
                 </div>
               </div>
               <p className="text-2xl font-bold">{data.isNightPerson ? "🌙 Creature of the Night" : "☀️ Early Bird Walker"}</p>
               <p className="text-gray-400 mt-2">Percentage of your chats happen between 11PM and 4AM.</p>
            </div>
          </section>

          {/* Topics Breakdown */}
          <section className="wrapped-card p-10 bg-purple-500/10 border-purple-500/30">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
              <div>
                <h4 className="text-purple-400 font-bold mb-2 uppercase tracking-widest text-sm">Topic Breakdown</h4>
                <h2 className="text-5xl font-black">RENAISSANCE MIND</h2>
              </div>
              <div className="mt-4 md:mt-0 text-right">
                <p className="text-5xl font-black text-purple-400">{data.topicDiversity}</p>
                <p className="text-sm font-bold text-gray-500">TOPICS EXPLORED</p>
              </div>
            </div>
            <div className="space-y-6">
              {data.topTopics.map((item, idx) => (
                <div key={item.topic}>
                  <div className="flex justify-between text-lg font-bold mb-2">
                    <span>#{idx + 1} {item.topic}</span>
                    <span className="text-gray-500">{item.count} prompts</span>
                  </div>
                  <div className="h-4 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 transition-all duration-1000" 
                      style={{ width: `${(item.count / data.topTopics[0].count) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Emotions & Emotions */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="wrapped-card p-10">
              <h4 className="text-emerald-400 font-bold mb-8 uppercase tracking-widest text-sm">Emotional Range</h4>
              <div className="grid grid-cols-2 gap-4">
                {data.emotions.slice(0, 4).map((emo) => (
                  <div key={emo.emotion} className="p-6 rounded-3xl bg-white/5 border border-white/10 text-center">
                    <div className="text-3xl mb-2">{emo.icon}</div>
                    <p className="text-2xl font-black">{emo.percentage}%</p>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">{emo.emotion}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="wrapped-card p-10 flex flex-col justify-between">
              <div>
                <h4 className="text-yellow-400 font-bold mb-8 uppercase tracking-widest text-sm">Longest Thread</h4>
                <p className="text-3xl font-black mb-4">"{data.longestChat.title}"</p>
                <div className="flex items-center gap-2 text-xl font-bold text-gray-400">
                  <span className="px-3 py-1 rounded-lg bg-yellow-400/20 text-yellow-400 text-sm">{data.longestChat.count} MESSAGES</span>
                  <span>in one go.</span>
                </div>
              </div>
              <div className="mt-8 p-6 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-300">Images Generated</span>
                  <span className="text-2xl font-black">{data.imagesGenerated}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-bold text-gray-300">Voice Mode Use</span>
                  <span className="text-2xl font-black">{data.voiceConvos}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Habits Analysis */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="wrapped-card p-10 border-red-500/20 bg-red-500/5">
              <h4 className="text-red-400 font-bold mb-8 uppercase tracking-widest text-sm flex items-center gap-2">
                🚩 Red Flags
              </h4>
              <ul className="space-y-6">
                {data.redFlags.map((flag, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="w-6 h-6 rounded bg-red-500/20 flex-shrink-0 flex items-center justify-center text-red-400 font-bold">!</div>
                    <p className="text-gray-300 font-medium">{flag}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="wrapped-card p-10 border-emerald-500/20 bg-emerald-500/5">
              <h4 className="text-emerald-400 font-bold mb-8 uppercase tracking-widest text-sm flex items-center gap-2">
                ✅ Green Flags
              </h4>
              <ul className="space-y-6">
                {data.greenFlags.map((flag, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="w-6 h-6 rounded bg-emerald-500/20 flex-shrink-0 flex items-center justify-center text-emerald-400 font-bold">✓</div>
                    <p className="text-gray-300 font-medium">{flag}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Final Banner */}
          <section className="py-20 text-center">
            <h2 className="text-4xl font-bold mb-12">Thanks for chatting!</h2>
            <div className="flex justify-center gap-4">
               <button 
                 onClick={() => window.location.reload()}
                 className="px-10 py-5 rounded-full wrapped-gradient font-black text-xl hover:scale-110 transition-transform shadow-2xl shadow-emerald-500/20"
               >
                 START OVER
               </button>
            </div>
            <p className="mt-12 text-gray-600 font-medium">Built by AI for Humans. No data left your browser.</p>
          </section>
        </div>
      )}
    </div>
  );
}
