
// app/page.tsx
'use client';

import { useState } from 'react';
import SalatTimesPanel from '@/components/SalatTimesPanel';
import SettingsModal from '@/components/SettingsModal';

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [volume, setVolume] = useState(0.7);

  return (
    <main className="relative">
      <SalatTimesPanel volume={volume} />
      
      {/* Botão de configurações */}
      <button
        onClick={() => setSettingsOpen(true)}
        className="fixed bottom-4 right-4 bg-green-600 hover:bg-green-700 text-white p-4 rounded-full shadow-lg z-40"
        aria-label="Configurações"
      >
        ⚙️
      </button>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        volume={volume}
        onVolumeChange={setVolume}
      />
    </main>
  );
}
