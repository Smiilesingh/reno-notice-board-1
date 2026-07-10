import React from 'react';
import { Plus, MegaphoneOff } from 'lucide-react';

interface EmptyStateProps {
  onAddClick: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onAddClick }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-white shadow-sm max-w-lg mx-auto mt-6">
      <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
        <MegaphoneOff className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 leading-snug">
        No Notices Found
      </h3>
      <p className="text-sm text-slate-500 mt-1.5 max-w-sm leading-relaxed">
        There are currently no active announcements or schedule boards published. Create your first notice to get started!
      </p>
      <button
        onClick={onAddClick}
        className="mt-6 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-200 transition-all duration-150 focus:outline-none"
      >
        <Plus className="w-4.5 h-4.5" />
        <span>Create First Notice</span>
      </button>
    </div>
  );
};
