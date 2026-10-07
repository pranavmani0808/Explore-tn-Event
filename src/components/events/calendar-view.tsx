import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FESTIVAL_CALENDAR_MONTHS, getEventsList } from '@/lib/data/events-data';
import { Calendar, Sparkles, MapPin, ChevronRight } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const currentMonthData = FESTIVAL_CALENDAR_MONTHS[selectedMonthIndex];
  const allEvents = getEventsList();

  return (
    <div className="space-y-6">
      {/* 12-Month Selector Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {FESTIVAL_CALENDAR_MONTHS.map((m, idx) => (
          <button
            key={m.month}
            onClick={() => setSelectedMonthIndex(idx)}
            className={`px-3 py-2 rounded-xl text-xs font-mono shrink-0 transition-all cursor-pointer ${
              selectedMonthIndex === idx
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-[#0d121a] text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            <div>{m.month}</div>
            <div className={`text-[10px] ${selectedMonthIndex === idx ? 'text-zinc-900' : 'text-emerald-400'}`}>
              {m.tamilMonth}
            </div>
          </button>
        ))}
      </div>

      {/* Selected Month Spotlight */}
      <div className="p-6 rounded-3xl bg-[#0d121a] border border-zinc-800/80 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white tracking-tight">{currentMonthData.month}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {currentMonthData.tamilMonth} Month
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-mono mt-1">{currentMonthData.season}</p>
          </div>
        </div>

        {/* Featured Month Festivals */}
        <div>
          <h4 className="text-xs font-mono uppercase text-zinc-400 font-bold mb-3 tracking-wider">
            Key Tamil Nadu Celebrations in {currentMonthData.month}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {currentMonthData.festivals.map((fest, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-start justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-white">{fest.name}</p>
                  <p className="text-[10px] font-mono text-emerald-400 mt-0.5">📍 {fest.district}</p>
                  <span className="text-[10px] text-zinc-500 font-mono mt-1 block">{fest.status}</span>
                </div>
                <Sparkles className="size-3.5 text-amber-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
