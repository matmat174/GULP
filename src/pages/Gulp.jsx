import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  AlertTriangle,
  CheckCircle2,
  Share2,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import { PERFORMANCE_THRESHOLDS, getTimerColor } from '../utils/performance';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import useGeolocation from '../hooks/useGeolocation';
import { useUser } from '../contexts/UserContext';
import { subscribeToAllBars } from '../services/barService';
import { recordPerformance } from '../services/performanceService';

const computeDistance = (lat1, lng1, lat2, lng2) => {
  if (lat1 == null || lng1 == null) return Infinity;
  const toRad = (x) => (x * Math.PI) / 180;
  const R = 6371000; // metres
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function Gulp({ selectedBar, setSelectedBar }) {
  const { user } = useUser();
  const [bars, setBars] = useState([]);
  const [showBarPicker, setShowBarPicker] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('Pinte');
  const [showShareModal, setShowShareModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [lastPerf, setLastPerf] = useState(null);

  // Load bars from Firestore
  useEffect(() => {
    const unsubscribe = subscribeToAllBars((updatedBars) => {
      setBars(updatedBars);
      if (!selectedBar && updatedBars.length > 0) {
        setSelectedBar(updatedBars[0]);
      }
    });
    return () => unsubscribe();
  }, []);

  const userCoords = useGeolocation();
  const timerRef = useRef(null);
  const holdIntervalRef = useRef(null);

  // dynamically compute distance
  const distance = computeDistance(
    userCoords.lat,
    userCoords.lng,
    selectedBar?.lat,
    selectedBar?.lng
  );

  // Charger la bibliothèque de confettis
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  // Timer logic
  useEffect(() => {
    if (isRunning) {
      const startTime = Date.now() - time;
      timerRef.current = setInterval(() => setTime(Date.now() - startTime), 10);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, time]);

  const triggerConfetti = () => {
    if (window.confetti) {
      window.confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#CEFF00', '#ffffff', '#22c55e'],
      });
    }
  };

  const handleInteractionStart = () => {
    // check geofence (< 100m)
    if (distance > 100) return;

    if (isRunning) {
      setIsRunning(false);
      const finalTime = time;
      setLastPerf((finalTime / 1000).toFixed(2));
      // Confettis si Elite
      if (finalTime < PERFORMANCE_THRESHOLDS[selectedFormat].elite) {
        triggerConfetti();
      }
      return;
    }

    setIsHolding(true);
    let start = Date.now();
    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min((elapsed / 500) * 100, 100);
      setHoldProgress(progress);
      if (progress === 100) {
        clearInterval(holdIntervalRef.current);
        setIsRunning(true);
        setTime(0);
        setIsHolding(false);
        setHoldProgress(0);
      }
    }, 20);
  };

  const handleInteractionEnd = () => {
    if (!isRunning) {
      setIsHolding(false);
      setHoldProgress(0);
      clearInterval(holdIntervalRef.current);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
      <div className="text-center pt-4">
        <h1 className="text-3xl font-black italic tracking-tighter text-[#CEFF00]">GULP!</h1>
        <p className="text-zinc-500 text-sm italic uppercase tracking-widest font-bold">Chrono de Compétition</p>
      </div>

      <div className="space-y-4">
        {/* Bar selector */}
        <div className="relative">
          <button
            onClick={() => setShowBarPicker(!showBarPicker)}
            className="w-full flex justify-between items-center px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl"
          >
            <span className="font-bold truncate">{selectedBar?.name || 'Sélectionner un bar'}</span>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full ${distance <= 100 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {distance === Infinity || distance == null ? '––' : `${Math.round(distance)}m`}
              </span>
              <ChevronDown size={16} className={`text-zinc-400 transition ${showBarPicker ? 'rotate-180' : ''}`} />
            </div>
          </button>
          {showBarPicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden z-30 max-h-48 overflow-y-auto">
              {bars.map((bar) => (
                <button
                  key={bar.id}
                  onClick={() => { setSelectedBar(bar); setShowBarPicker(false); }}
                  className={`w-full text-left px-4 py-2.5 hover:bg-zinc-800 transition border-b border-zinc-800/50 last:border-0 ${selectedBar?.id === bar.id ? 'bg-[#CEFF00]/10 text-[#CEFF00]' : 'text-white'}`}
                >
                  <p className="font-semibold text-sm truncate">{bar.name}</p>
                  <p className="text-xs text-zinc-500 truncate">{bar.address}, {bar.city}</p>
                </button>
              ))}
              {bars.length === 0 && (
                <p className="px-4 py-3 text-zinc-500 text-sm text-center">Aucun bar disponible</p>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {Object.keys(PERFORMANCE_THRESHOLDS).map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFormat(f)}
              className={`flex-1 min-w-[80px] py-3 rounded-xl border font-bold transition-all ${
                selectedFormat === f
                  ? 'bg-[#CEFF00] text-black border-[#CEFF00]'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        {distance != null && distance > 100 && (
          <div className="absolute top-0 z-10 bg-red-600/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 animate-bounce">
            <AlertTriangle size={16} /> Hors-Zone (Max 100m)
          </div>
        )}
        <div
          className={`text-8xl font-black font-mono mb-12 tabular-nums transition-colors duration-300 ${getTimerColor(
            time,
            selectedFormat
          )}`}
        >
          {(time / 1000).toFixed(2)}s
        </div>
        <div className="relative group">
          <div
            className={`absolute inset-0 rounded-full blur-xl group-active:scale-125 transition-all duration-500 ${
              isRunning ? 'bg-red-500/20' : 'bg-[#CEFF00]/20'
            }`}
          ></div>
          <button
            onMouseDown={handleInteractionStart}
            onMouseUp={handleInteractionEnd}
            onTouchStart={handleInteractionStart}
            onTouchEnd={handleInteractionEnd}
            disabled={distance == null || distance > 100}
            className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center border-8 transition-all ${
              isHolding ? 'scale-90 border-transparent' : isRunning ? 'border-red-500' : 'border-[#CEFF00]'
            } overflow-hidden bg-black`}
          >
            <div className="absolute bottom-0 w-full bg-[#CEFF00] transition-all duration-75" style={{ height: `${holdProgress}%` }}></div>
            <span
              className={`relative z-10 font-black text-xl uppercase ${
                holdProgress > 50 ? 'text-black' : isRunning ? 'text-red-500' : 'text-white'
              }`}
            >
              {isRunning ? 'STOP' : isHolding ? 'READY' : 'START'}
            </span>
          </button>
        </div>
      </div>

      {lastPerf && !isRunning && (
        <Card className="flex items-center justify-between animate-in slide-in-from-bottom duration-300">
          <div>
            <p className="text-xs text-zinc-500 uppercase font-bold">Performance {selectedFormat}</p>
            <p className={`text-2xl font-black ${getTimerColor(lastPerf * 1000, selectedFormat)}`}>{lastPerf}s</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="p-3" onClick={() => setShowShareModal(true)}>
              <Share2 size={20} />
            </Button>
            <Button variant="danger" className="p-3" onClick={() => setLastPerf(null)}>
              <Trash2 size={20} />
            </Button>
            <Button
              variant="primary"
              className="p-3"
              disabled={saving}
              onClick={async () => {
                if (!user || !selectedBar) return;
                try {
                  setSaving(true);
                  await recordPerformance({
                    userId: user.id,
                    userName: user.name,
                    groupId: null,
                    barId: selectedBar.id,
                    barName: selectedBar.name,
                    format: selectedFormat,
                    timeInSeconds: parseFloat(lastPerf),
                    distance: Math.round(distance),
                    latitude: userCoords.lat,
                    longitude: userCoords.lng,
                  });
                  setLastPerf(null);
                } catch (err) {
                  console.error('Save error:', err);
                } finally {
                  setSaving(false);
                }
              }}
            >
              <CheckCircle2 size={20} />
            </Button>
          </div>
        </Card>
      )}
      <div className="pb-20 text-center text-[10px] text-zinc-600 uppercase tracking-widest">
        L'abus d'alcool est dangereux
      </div>
    </div>
  );
}
