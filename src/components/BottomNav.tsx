import React from 'react';
import { BookOpen, CalendarDays, SlidersHorizontal, Sun, Timer } from 'lucide-react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  timerRunning: boolean;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'live', label: 'Clima', icon: Sun },
  { id: 'manual', label: 'Manual', icon: SlidersHorizontal },
  { id: 'timer', label: 'Sesión', icon: Timer },
  { id: 'diary', label: 'Diario', icon: CalendarDays },
  { id: 'guide', label: 'Guía', icon: BookOpen },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect, timerRunning }) => {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
      <nav
        aria-label="Navegación principal"
        className="pointer-events-auto flex w-full max-w-[420px] items-center justify-between rounded-full border border-[#E3DAC0] bg-[#EFE9D5]/95 p-1.5 shadow-[0_12px_32px_rgba(61,34,24,0.16)] backdrop-blur-md"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center rounded-full py-2.5 transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#3D2218] text-[#FAF7EC] shadow-[0_4px_12px_rgba(61,34,24,0.28)]'
                  : 'text-[#6B5044] hover:text-[#3D2218]'
              }`}
            >
              <div className="relative">
                <Icon className="h-[19px] w-[19px] stroke-[2.1]" />
                {id === 'timer' && timerRunning && (
                  <span
                    className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 ${
                      isActive
                        ? 'border-[#3D2218] bg-[#E8A54B]'
                        : 'border-[#EFE9D5] bg-[#C24E32]'
                    } animate-pulse`}
                  />
                )}
              </div>
              <span
                className={`mt-0.5 text-[10px] font-bold tracking-tight ${
                  isActive ? 'text-[#FAF7EC]' : 'text-[#6B5044]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
