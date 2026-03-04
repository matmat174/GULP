import React from 'react';
import { MOCK_RANKING } from '../utils/mockData';
import { getTimerColor } from '../utils/performance';
import Card from '../components/ui/Card';

export default function Ranking() {
  return (
    <div className="h-full space-y-6 animate-in fade-in duration-500 pt-4">
      <h2 className="text-2xl font-black italic uppercase">Classement</h2>
      <div className="space-y-3">
        {MOCK_RANKING.map((rank, i) => (
          <Card key={rank.id} className="flex items-center gap-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black ${i === 0 ? 'bg-[#CEFF00] text-black' : 'bg-zinc-800'}`}>{i + 1}</div>
            <div className="flex-1"><p className="font-bold">{rank.name}</p><p className="text-xs text-zinc-500">{rank.format} • {rank.date}</p></div>
            <div className={`text-right font-black text-xl ${getTimerColor(parseFloat(rank.time) * 1000, rank.format)}`}>{rank.time}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
