import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between h-[280px] animate-pulse"
        >
          <div>
            {/* Top badges placeholder */}
            <div className="flex gap-2 mb-4">
              <div className="h-6 w-16 bg-slate-100 rounded-full" />
               <div className="h-6 w-20 bg-slate-100 rounded-full" />
            </div>

            {/* Title placeholder */}
            <div className="space-y-2 mb-4">
              <div className="h-5 w-3/4 bg-slate-100 rounded-lg" />
              <div className="h-5 w-1/2 bg-slate-100 rounded-lg" />
            </div>

            {/* Body paragraph placeholder */}
            <div className="space-y-1.5">
              <div className="h-3.5 w-full bg-slate-50 rounded" />
              <div className="h-3.5 w-11/12 bg-slate-50 rounded" />
              <div className="h-3.5 w-4/5 bg-slate-50 rounded" />
            </div>
          </div>

          {/* Footer detail placeholders */}
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between mt-6">
            <div className="flex items-center gap-1.5">
              <div className="h-4 w-4 bg-slate-100 rounded-full" />
              <div className="h-3.5 w-24 bg-slate-50 rounded" />
            </div>
            <div className="flex gap-2">
              <div className="h-7 w-7 bg-slate-50 rounded-lg" />
              <div className="h-7 w-7 bg-slate-50 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
