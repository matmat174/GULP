import React, { useState, useEffect } from 'react';
import { User, Store, Edit2, LogOut, TrendingUp, Calendar, Zap, Beer, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useUser } from '../contexts/UserContext';
import { getUserPerformances } from '../services/performanceService';

export default function Profile({ isProMode, setIsProMode }) {
  const { user, loading: userLoading, updateName, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [performances, setPerformances] = useState([]);
  const [startDate, setStartDate] = useState('');

  // Load user performances
  useEffect(() => {
    if (!user) return;
    getUserPerformances(user.id, 200)
      .then(setPerformances)
      .catch(() => setPerformances([]));
  }, [user]);

  // Set default start date to 7 days ago
  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    setStartDate(d.toISOString().split('T')[0]);
  }, []);

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateName(nameInput.trim());
    }
    setIsEditing(false);
  };

  // Analytics calculations
  const avgSpeed = performances.length > 0
    ? (performances.reduce((sum, p) => sum + (p.timeInSeconds || 0), 0) / performances.length).toFixed(2)
    : '—';

  const weeklyCount = performances.filter((p) => {
    const created = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return created >= weekAgo;
  }).length;

  const dailyAvg = (() => {
    if (!startDate || performances.length === 0) return '—';
    const start = new Date(startDate);
    const now = new Date();
    const days = Math.max(1, Math.ceil((now - start) / (1000 * 60 * 60 * 24)));
    const count = performances.filter((p) => {
      const created = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt);
      return created >= start;
    }).length;
    return (count / days).toFixed(1);
  })();

  const bestTime = performances.length > 0
    ? Math.min(...performances.map((p) => p.timeInSeconds || Infinity)).toFixed(2)
    : '—';

  if (userLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-black text-zinc-400">
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="h-full space-y-5 animate-in fade-in duration-500 pb-24 overflow-y-auto">
      {/* Profile Header */}
      <div className="flex flex-col items-center pt-6">
        <div className="w-20 h-20 rounded-full bg-zinc-800 border-4 border-[#CEFF00] flex items-center justify-center mb-3 shadow-[0_0_20px_rgba(206,255,0,0.2)]">
          <User size={40} className="text-zinc-500" />
        </div>
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={user?.name || 'Pseudo'}
              className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-white text-center focus:outline-none focus:border-[#CEFF00]"
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              autoFocus
            />
            <Button variant="primary" className="px-3 py-1.5 text-sm" onClick={handleSaveName}>OK</Button>
          </div>
        ) : (
          <button onClick={() => { setIsEditing(true); setNameInput(user?.name || ''); }} className="flex items-center gap-2 group">
            <h2 className="text-xl font-black text-white">{user?.name || 'Anonymous'}</h2>
            <Edit2 size={14} className="text-zinc-500 group-hover:text-[#CEFF00] transition" />
          </button>
        )}
        <p className="text-[#CEFF00] font-bold text-xs mt-1 uppercase tracking-widest">
          {performances.length >= 50 ? 'Gulp Legend' : performances.length >= 20 ? 'Gulp Master' : performances.length >= 5 ? 'Gulp Rookie' : 'Newcomer'}
        </p>
      </div>

      {/* QR Code */}
      <Card className="flex flex-col items-center p-6 space-y-3">
        <p className="text-sm font-bold text-[#CEFF00] uppercase tracking-wider">Ma Carte Membre</p>
        <div className="bg-white p-3 rounded-2xl">
          <QRCodeSVG
            value={user?.id ? `gulp-member:${user.id}` : 'gulp-member:unknown'}
            size={180}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
            imageSettings={{
              src: '',
              height: 0,
              width: 0,
            }}
          />
        </div>
        <p className="text-[10px] text-zinc-500 text-center">
          Présentez ce QR au barman pour valider vos réductions partenaires.
        </p>
      </Card>

      {/* Consumption Analytics */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <TrendingUp size={18} className="text-[#CEFF00]" />
          Mes Statistiques
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <Card className="text-center">
            <Zap size={20} className="text-[#CEFF00] mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{avgSpeed}<span className="text-sm text-zinc-400">s</span></p>
            <p className="text-xs text-zinc-500">Vitesse Moyenne</p>
          </Card>
          <Card className="text-center">
            <Beer size={20} className="text-[#CEFF00] mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{weeklyCount}</p>
            <p className="text-xs text-zinc-500">Cette Semaine</p>
          </Card>
          <Card className="text-center">
            <Calendar size={20} className="text-[#CEFF00] mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{dailyAvg}</p>
            <p className="text-xs text-zinc-500">Moy. /Jour</p>
          </Card>
          <Card className="text-center">
            <Clock size={20} className="text-[#CEFF00] mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{bestTime}<span className="text-sm text-zinc-400">s</span></p>
            <p className="text-xs text-zinc-500">Meilleur Temps</p>
          </Card>
        </div>
        <div className="mt-3">
          <label className="text-xs text-zinc-400 block mb-1">Date de début pour moy. journalière</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#CEFF00]"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          variant="secondary"
          className="w-full flex items-center justify-center gap-2"
          onClick={() => setIsProMode(!isProMode)}
        >
          <Store size={18} />
          {isProMode ? 'Quitter le Mode Pro' : 'Mode Barman'}
        </Button>
        <Button
          variant="outline"
          className="w-full flex items-center justify-center gap-2"
          onClick={logout}
        >
          <LogOut size={18} />
          Déconnexion
        </Button>
      </div>
    </div>
  );
}
