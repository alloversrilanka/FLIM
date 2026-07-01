import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export default function BottomNav({ items }: { items: NavItem[] }) {
  return (
    <nav
      className="shrink-0 border-t border-navy/10 bg-white flex items-stretch"
      aria-label="Primary"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
              isActive ? 'text-saffron' : 'text-navy/45 hover:text-navy/70'
            }`
          }
        >
          <item.icon className="w-5 h-5" aria-hidden />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
