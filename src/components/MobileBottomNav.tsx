import { Activity, Crown, LayoutList, Settings2, Ticket } from 'lucide-react';
import { TabView } from '../types';

interface MobileBottomNavProps {
  activeTab: TabView;
  onTabChange: (tab: TabView) => void;
  slipCount: number;
}

const ITEMS: {
  id: TabView;
  label: string;
  Icon: typeof LayoutList;
}[] = [
  { id: 'free', label: 'Free', Icon: LayoutList },
  { id: 'vip', label: 'VIP', Icon: Crown },
  { id: 'live', label: 'Live', Icon: Activity },
  { id: 'slip', label: 'Slip', Icon: Ticket },
  { id: 'manage', label: 'Manage', Icon: Settings2 },
];

export function MobileBottomNav({
  activeTab,
  onTabChange,
  slipCount,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#0b1120]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-5 items-center">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          const activeColor =
            id === 'vip' ? 'text-amber-400' : 'text-emerald-400';

          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 ${
                isActive ? activeColor : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">
                {id === 'slip' && slipCount > 0 ? `Slip (${slipCount})` : label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
