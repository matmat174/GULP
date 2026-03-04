import React from 'react';
import {
  Map as MapIcon,
  Beer,
  Timer,
  Trophy,
  User
} from 'lucide-react';

function NavIcon({ active, icon: IconComponent, onClick }) {
  return (
    <button onClick={onClick} className={`transition-colors ${active ? 'text-[#CEFF00]' : 'text-zinc-600'}`}>
      <IconComponent size={24} />
    </button>
  );
}

export default function Navbar({ activeTab, setActiveTab }) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-black/80 backdrop-blur-xl border-t border-zinc-900 px-6 py-4 flex justify-between items-center z-50">
      <NavIcon active={activeTab === 'discover'} icon={MapIcon} onClick={() => setActiveTab('discover')} />
      <NavIcon active={activeTab === 'groups'} icon={Beer} onClick={() => setActiveTab('groups')} />
      <div className="relative -top-6">
        <button
          onClick={() => setActiveTab('gulp')}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-[#CEFF00]/20 transition-all ${
            activeTab === 'gulp' ? 'bg-[#CEFF00] text-black scale-110' : 'bg-zinc-800 text-white'
          }`}
        >
          <Timer size={28} />
        </button>
      </div>
      <NavIcon active={activeTab === 'ranking'} icon={Trophy} onClick={() => setActiveTab('ranking')} />
      <NavIcon active={activeTab === 'profile'} icon={User} onClick={() => setActiveTab('profile')} />
    </nav>
  );
}
