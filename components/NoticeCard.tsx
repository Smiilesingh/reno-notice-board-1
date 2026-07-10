import React from 'react';
import { Edit2, Trash2, Calendar } from 'lucide-react';
import { Notice } from '../types/notice';

interface NoticeCardProps {
  notice: Notice;
  onEdit: (notice: Notice) => void;
  onDelete: (id: string) => void;
  onViewDetails: (notice: Notice) => void;
}

export const NoticeCard: React.FC<NoticeCardProps> = ({ notice, onEdit, onDelete, onViewDetails }) => {
  const isUrgent = notice.priority === 'Urgent';

  const getBadgeStyles = () => {
    if (isUrgent) {
      return 'bg-red-50 text-red-600 border-red-100';
    }
    switch (notice.category) {
      case 'Exam':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Event':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      default:
        return 'bg-slate-50 text-slate-500 border-slate-200/80';
    }
  };

  const formattedDate = new Date(notice.publishDate).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <div 
      onClick={() => onViewDetails(notice)}
      className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:py-4.5 sm:px-6 hover:bg-slate-50 cursor-pointer transition-colors duration-150 gap-4"
    >
      
      {/* Left and Center Sections: Badge, Title & Body Subtitle */}
      <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
        
        {/* Pastel Type/Priority Badge */}
        <span className={`inline-flex items-center shrink-0 justify-center px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${getBadgeStyles()} min-w-[64px] text-center`}>
          {isUrgent ? 'Urgent' : notice.category}
        </span>

        {/* Title and truncated description */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h4 
              className="font-semibold text-slate-900 text-xs sm:text-sm group-hover:text-indigo-600 transition-colors duration-150 truncate"
            >
              {notice.title}
            </h4>
            {isUrgent && (
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" title="Urgent Action Required" />
            )}
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate max-w-2xl font-normal leading-normal">
            {notice.body}
          </p>
        </div>

      </div>

      {/* Right Section: Time Meta & Edit/Delete Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0 border-t border-slate-100 sm:border-t-0 pt-3 sm:pt-0">
        
        {/* Date Meta stamp */}
        <div className="flex items-center gap-2 text-slate-400 text-[11px] font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-300" />
          <div className="text-left leading-none">
            <p className="text-slate-600 font-semibold">{formattedDate}</p>
          </div>
        </div>

        {/* Edit and Delete clean icon triggers */}
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onEdit(notice)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-all duration-150 cursor-pointer"
            title="Edit announcement"
            aria-label="Edit announcement"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(notice.id)}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all duration-150 cursor-pointer"
            title="Delete announcement"
            aria-label="Delete announcement"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
};
