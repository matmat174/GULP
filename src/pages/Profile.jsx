import React from 'react';
import { User, Store, QrCode } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function Profile({ isProMode, setIsProMode }) {
  return (
    <div className="h-full space-y-6 animate-in fade-in duration-500 flex flex-col items-center pt-8">
      <div className="w-24 h-24 rounded-full bg-zinc-800 border-4 border-[#CEFF00] flex items-center justify-center mb-4"><User size={48} className="text-zinc-600" /></div>
      <h2 className="text-2xl font-black">Arthur_Flow</h2>
      <p className="text-[#CEFF00] font-bold text-sm">Gulp Master Niveau 12</p>
      <Card className="flex flex-col items-center p-8 space-y-4 w-full">
        <div className="bg-white p-4 rounded-2xl"><QrCode size={180} className="text-black" /></div>
        <p className="text-xs text-zinc-500 text-center">Présentez ce code au barman pour valider vos réductions.</p>
      </Card>
      <Button variant="secondary" className="w-full flex items-center justify-center gap-2" onClick={() => setIsProMode(!isProMode)}><Store size={18} /> {isProMode ? "Quitter le Mode Pro" : "Mode Barman"}</Button>
    </div>
  );
}
