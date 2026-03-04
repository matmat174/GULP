import React, { useState } from 'react';
import { UserProvider } from './contexts/UserContext';
import Navbar from './components/Navbar';
import Discover from './pages/Discover';
import Groups from './pages/Groups';
import Gulp from './pages/Gulp';
import Ranking from './pages/Ranking';
import Profile from './pages/Profile';
import { MOCK_BARS } from './utils/mockData';
import './index.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('gulp');
  const [selectedBar, setSelectedBar] = useState(MOCK_BARS[0]);
  const [isProMode, setIsProMode] = useState(false);

  return (
    <UserProvider>
      <div className="max-w-md mx-auto h-screen bg-black text-white flex flex-col font-sans selection:bg-[#CEFF00]">
        <main className="flex-1 overflow-y-auto px-4 pb-4">
          {activeTab === 'discover' && <Discover />}
          {activeTab === 'groups' && <Groups />}
          {activeTab === 'gulp' && <Gulp selectedBar={selectedBar} setSelectedBar={setSelectedBar} />}
          {activeTab === 'ranking' && <Ranking />}
          {activeTab === 'profile' && <Profile isProMode={isProMode} setIsProMode={setIsProMode} />}
        </main>
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </UserProvider>
  );
}
