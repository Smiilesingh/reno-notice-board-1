import React from 'react';
import { Plus, Bell, Menu } from 'lucide-react';

interface NavbarProps {
  onAddClick: () => void;
  notificationCount?: number;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  searchQuery?: string;
  onMenuClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onAddClick, 
  notificationCount = 3,
  onSearchChange,
  searchQuery = '',
  onMenuClick
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand/Logo Area */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuClick}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors duration-150 md:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.34 15.82a1.2 1.2 0 1 1-1.697-1.697 1.2 1.2 0 0 1 1.697 1.697ZM15.18 10.98a1.2 1.2 0 1 1-1.698-1.697 1.2 1.2 0 0 1 1.698 1.697ZM18.82 15.82a1.2 1.2 0 1 1-1.697-1.697 1.2 1.2 0 0 1 1.697 1.697ZM10.34 10.98a1.2 1.2 0 1 1-1.697-1.697 1.2 1.2 0 0 1 1.697 1.697Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25V18a2.25 2.25 0 0 0 2.25 2.25h13.5A2.25 2.25 0 0 0 21 18V8.25m-18 0V6a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 19.5 6v2.25m-16.5 0h16.5" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold text-slate-900 tracking-tight leading-none">
                Reno Notice Board
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-0.5">
                Enterprise Portal
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Search Box (Inline alignment mirroring the layout reference) */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search notices by title, body, or category..."
              value={searchQuery}
              onChange={onSearchChange}
              className="w-full px-3.5 py-1.5 pl-9 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 text-xs placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-colors duration-150"
            />
            <svg 
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Quick actions controls */}
        <div className="flex items-center gap-3">
          {/* Notifications Trigger */}
          <button
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors duration-150 relative"
            aria-label="View notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {/* Add Notice CTA button */}
          <button
            onClick={onAddClick}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-3.5 py-2 rounded-lg transition-colors duration-150 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Notice</span>
          </button>

          {/* Neutral Profile initials component */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
            <div 
              className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 uppercase"
              title="Admin User"
            >
              AD
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-slate-700 leading-none">Admin</p>
              <p className="text-[10px] text-slate-400 font-medium leading-none mt-1">Administrator</p>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
};
