
// components/SettingsModal.tsx
'use client';

import { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

export default function SettingsModal({ isOpen, onClose, volume, onVolumeChange }: SettingsModalProps) {
  const { permission, requestPermission } = useNotifications();
  const [adhanEnabled, setAdhanEnabled] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Configurações</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* Notificações */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Notificações</h3>
            <button
              onClick={requestPermission}
              className={`w-full py-3 rounded-lg font-semibold ${
                permission === 'granted'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
            >
              {permission === 'granted' ? '✓ Notificações Ativadas' : 'Ativar Notificações'}
            </button>
          </div>

          {/* Volume do Adhan */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Volume do Adhan</h3>
            <div className="flex items-center gap-4">
              <span className="text-white">🔊</span>
              <input
                type="range"
                min="0"
                max="100"
                value={volume * 100}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-white w-12 text-right">{Math.round(volume * 100)}%</span>
            </div>
          </div>

          {/* Ativar/Desativar Adhan */}
          <div>
            <label className="flex items-center justify-between">
              <span className="text-white text-lg">Tocar Adhan</span>
              <input
                type="checkbox"
                checked={adhanEnabled}
                onChange={(e) => setAdhanEnabled(e.target.checked)}
                className="w-6 h-6"
              />
            </label>
          </div>

          {/* Informações */}
          <div className="pt-4 border-t border-gray-700">
            <p className="text-sm text-gray-400">
              📱 Adicione este app à tela inicial para receber notificações mesmo quando o navegador estiver fechado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}