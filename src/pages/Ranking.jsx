import React, { useState, useEffect } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { getTimerColor } from '../utils/performance';
import Card from '../components/ui/Card';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function Ranking() {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'performances'),
      orderBy('timeInSeconds', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const perfs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

      // Deduplicate: keep best time per user per format
      const best = {};
      perfs.forEach((p) => {
        const key = `${p.userId}_${p.format}`;
        if (!best[key] || p.timeInSeconds < best[key].timeInSeconds) {
          best[key] = p;
        }
      });

      const sorted = Object.values(best).sort((a, b) => a.timeInSeconds - b.timeInSeconds);
      setRankings(sorted);
      setLoading(false);
    }, () => setLoading(false));

    return () => unsubscribe();
  }, []);

  return (
    <div className="h-full space-y-6 animate-in fade-in duration-500 pt-4 pb-24 overflow-y-auto">
      <div className="flex items-center gap-2">
        <Trophy size={24} className="text-[#CEFF00]" />
        <h2 className="text-2xl font-black italic uppercase">Classement</h2>
      </div>
      {loading ? (
        <div className="text-center text-zinc-400 py-12">Chargement...</div>
      ) : rankings.length === 0 ? (
        <div className="text-center text-zinc-500 py-12">
          <p className="text-lg">Aucune performance enregistrée</p>
          <p className="text-sm mt-1">Complète un GULP pour apparaître ici !</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rankings.map((rank, i) => (
            <Card key={rank.id} className={`flex items-center gap-4 ${i === 0 ? 'border-[#CEFF00]' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${
                i === 0 ? 'bg-[#CEFF00] text-black' : i === 1 ? 'bg-zinc-600 text-white' : i === 2 ? 'bg-amber-700 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}>{i + 1}</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{rank.userName || 'Anonymous'}</p>
                <p className="text-xs text-zinc-500">{rank.format} • {rank.barName || ''}</p>
              </div>
              <div className={`text-right font-black text-xl ${getTimerColor(rank.timeInSeconds * 1000, rank.format)}`}>
                {rank.timeInSeconds.toFixed(2)}s
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
