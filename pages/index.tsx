import { useState, useEffect, useMemo, useCallback } from 'react';
import { Navbar } from '../components/Navbar';
import { NoticeCard } from '../components/NoticeCard';
import { NoticeFormModal } from '../components/NoticeFormModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { ToastContainer, ToastMessage, ToastType } from '../components/Toast';
import { Notice, CreateNoticeInput } from '../types/notice';
import { noticeService } from '../services/noticeService';
import { 
  Search, 
  SlidersHorizontal, 
  Calendar, 
  FolderLock, 
  LayoutDashboard, 
  FileText, 
  Layers, 
  AlertCircle, 
  Archive, 
  Settings, 
  Mail, 
  Phone, 
  Clock, 
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

export default function Home() {
  // Data State
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');

  // Modals & Active selection states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [detailedNotice, setDetailedNotice] = useState<Notice | null>(null);
  const [noticeIdToDelete, setNoticeIdToDelete] = useState<string | null>(null);

  // Sidebar mobile toggle state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Operation indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast System
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch notices
  const loadNotices = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    const result = await noticeService.getNotices();
    if (result.success && result.data) {
      setNotices(result.data);
      setError(null);
    } else {
      setError(result.message);
      addToast('error', result.message);
    }
    if (!silent) setLoading(false);
  }, [addToast]);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  // Global ESC Key Listener to dismiss overlays
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileSidebarOpen(false);
        setIsDetailsModalOpen(false);
        setIsSettingsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Create or Update Form Handler
  const handleFormSubmit = async (formData: CreateNoticeInput): Promise<boolean> => {
    setIsSubmitting(true);
    let result;

    if (selectedNotice) {
      // Edit Mode
      result = await noticeService.updateNotice(selectedNotice.id, formData);
    } else {
      // Create Mode
      result = await noticeService.createNotice(formData);
    }

    setIsSubmitting(false);

    if (result.success) {
      addToast(
        'success',
        selectedNotice ? 'Notice updated successfully' : 'Notice published successfully'
      );
      loadNotices(true); // reload notice board data silently
      return true;
    } else {
      const errMsg = result.message || 'Verification or server error';
      addToast('error', errMsg);
      return false;
    }
  };

  // Delete Action Handler
  const handleDeleteConfirm = async () => {
    if (!noticeIdToDelete) return;
    setIsDeleting(true);
    const result = await noticeService.deleteNotice(noticeIdToDelete);
    setIsDeleting(false);

    if (result.success) {
      addToast('success', 'Notice deleted successfully');
      setIsDeleteModalOpen(false);
      // If we deleted the notice that is currently being detailed, close that details modal
      if (detailedNotice && detailedNotice.id === noticeIdToDelete) {
        setIsDetailsModalOpen(false);
        setDetailedNotice(null);
      }
      setNoticeIdToDelete(null);
      loadNotices(true);
    } else {
      addToast('error', result.message);
    }
  };

  // Open Form modal in edit mode
  const handleEditClick = (notice: Notice) => {
    setSelectedNotice(notice);
    setIsFormModalOpen(true);
  };

  // Open Delete Confirm Modal
  const handleDeleteClick = (id: string) => {
    setNoticeIdToDelete(id);
    setIsDeleteModalOpen(true);
  };

  // Open Form modal in create mode
  const handleAddClick = () => {
    setSelectedNotice(null);
    setIsFormModalOpen(true);
  };

  // Open Details Modal
  const handleViewDetailsClick = (notice: Notice) => {
    setDetailedNotice(notice);
    setIsDetailsModalOpen(true);
  };

  // Filter logic (Memoized)
  const filteredNotices = useMemo(() => {
    return notices.filter((notice) => {
      if (selectedCategory !== 'All' && notice.category !== selectedCategory) {
        return false;
      }
      if (selectedPriority !== 'All' && notice.priority !== selectedPriority) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        return (
          notice.title.toLowerCase().includes(query) ||
          notice.body.toLowerCase().includes(query) ||
          notice.category.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [notices, selectedCategory, selectedPriority, searchQuery]);

  // Premium Featured Spot: Select the most urgent announcement or latest if none
  const featuredNotice = useMemo(() => {
    const urgentItems = notices.filter(n => n.priority === 'Urgent');
    if (urgentItems.length > 0) return urgentItems[0];
    return notices[0] || null;
  }, [notices]);

  // Default images for category specific listings (Unsplash professional fallbacks)
  const getCategoryImages = (category: string, userImage?: string | null) => {
    if (userImage && userImage.trim() !== '') {
      return { local: userImage, fallback: userImage };
    }
    switch (category) {
      case 'Exam':
        return {
          local: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&auto=format&fit=crop&q=80',
          fallback: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&auto=format&fit=crop&q=80'
        };
      case 'Event':
        return {
          local: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&auto=format&fit=crop&q=80',
          fallback: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&auto=format&fit=crop&q=80'
        };
      default:
        return {
          local: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80',
          fallback: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80'
        };
    }
  };

  // Notice Stats calculations (Memoized)
  const stats = useMemo(() => {
    return {
      total: notices.length,
      urgent: notices.filter((n) => n.priority === 'Urgent').length,
      events: notices.filter((n) => n.category === 'Event').length,
      exams: notices.filter((n) => n.category === 'Exam').length,
    };
  }, [notices]);

  // Quick navigation helpers for sidebar items
  const handleSidebarTabClick = (tabName: string) => {
    setActiveTab(tabName);
    setIsMobileSidebarOpen(false);

    if (tabName === 'All Notices' || tabName === 'Dashboard') {
      setSelectedCategory('All');
      setSelectedPriority('All');
    } else if (tabName === 'Categories') {
      setSelectedCategory('Exam'); // Filter to exam as default category highlight
      setSelectedPriority('All');
    } else if (tabName === 'Priorities') {
      setSelectedCategory('All');
      setSelectedPriority('Urgent'); // Filter to urgent priority
    }
  };

  // Shared Sidebar Content Render Component
  const renderSidebarContent = () => {
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div className="space-y-6">
          
          {/* Navigation block */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Navigation</p>
            <nav className="space-y-1">
              {[
                { name: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
                { name: 'All Notices', icon: <FileText className="w-4 h-4" /> },
                { name: 'Categories', icon: <Layers className="w-4 h-4" /> },
                { name: 'Priorities', icon: <AlertCircle className="w-4 h-4" /> },
                { name: 'Calendar', icon: <Calendar className="w-4 h-4" /> },
                { name: 'Archive', icon: <Archive className="w-4 h-4" /> },
              ].map((item) => {
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => handleSidebarTabClick(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      isActive 
                        ? 'bg-slate-100 text-slate-950 font-bold' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className={isActive ? 'text-indigo-600' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* General Utilities block */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">System</p>
            <button 
              onClick={() => {
                setIsSettingsModalOpen(true);
                setIsMobileSidebarOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Settings</span>
            </button>
          </div>

          {/* Custom Administration Contact Block */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 text-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-semibold">
              <div className="w-6 h-6 bg-indigo-50 text-indigo-600 rounded flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
              </div>
              <span>Contact Admin Office</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              Need official updates or credential troubleshooting? Reach out to administration support.
            </p>
            <div className="space-y-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200">
              <a href="mailto:admin@rgcet.edu.in" className="flex items-center gap-2 hover:text-indigo-600 transition-colors duration-150">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">admin@rgcet.edu.in</span>
              </a>
              <a href="tel:+911234567890" className="flex items-center gap-2 hover:text-indigo-600 transition-colors duration-150">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>+91 12345 67890</span>
              </a>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>09:00 AM - 05:00 PM</span>
              </div>
            </div>
          </div>

        </div>

        {/* School branding label */}
        <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-medium mt-6">
          <p className="font-semibold text-slate-600">Reno Group of Colleges</p>
          <p className="mt-1">© 2026 All rights reserved.</p>
          <p>Version 1.0.0</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans selection:bg-indigo-50 text-slate-800">
      {/* Dynamic Header / Navbar */}
      <Navbar 
        onAddClick={handleAddClick} 
        onMenuClick={() => setIsMobileSidebarOpen(true)}
        notificationCount={stats.urgent}
        searchQuery={searchQuery}
        onSearchChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Main Framework Layout Container */}
      <div className="flex-grow flex max-w-7xl w-full mx-auto relative">
        
        {/* Desktop Sidebar Pane */}
        <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:flex flex-col shrink-0">
          {renderSidebarContent()}
        </aside>

        {/* MOBILE SIDEBAR DRAWER (Sliding drawer with backdrop) */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop overlay */}
            <div 
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            {/* Slide-over panel */}
            <div className="relative flex flex-col w-full max-w-xs bg-white p-6 border-r border-slate-200 shadow-xl transition-transform duration-200 ease-out animate-in">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25V18a2.25 2.25 0 0 0 2.25 2.25h13.5A2.25 2.25 0 0 0 21 18V8.25m-18 0V6a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 19.5 6v2.25m-16.5 0h16.5" />
                    </svg>
                  </div>
                  <span className="font-semibold text-xs tracking-tight">Reno Notice Board</span>
                </div>
                <button 
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              {renderSidebarContent()}
            </div>
          </div>
        )}

        {/* Right Dashboard Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          
          {/* Header area - Extremely compact & Clean */}
          <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2 border-b border-slate-100 pb-5">
            <div>
              <h2 className="section-title">
                Notice Board
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Publish and manage official academic schedules, upcoming campus events, and key exam announcements.
              </p>
            </div>
            
            {/* Academic Month details */}
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md self-start md:self-auto">
              <Calendar className="w-3.5 h-3.5" />
              <span>July 2026</span>
            </div>
          </div>

          {/* Clean Horizontal Metrics Strip (No colored boxes, just clean horizontal layouts) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-200/60">
            <div className="flex flex-col items-center sm:items-start px-2">
              <span className="metric-number">{stats.total}</span>
              <span className="metric-label mt-1">Total Notices</span>
            </div>
            <div className="flex flex-col items-center sm:items-start px-2 sm:border-l border-slate-200">
              <span className="metric-number text-red-600 flex items-center gap-1">
                {stats.urgent}
                {stats.urgent > 0 && <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />}
              </span>
              <span className="metric-label mt-1">Urgent Attention</span>
            </div>
            <div className="flex flex-col items-center sm:items-start px-2 border-l border-slate-200">
              <span className="metric-number">{stats.events}</span>
              <span className="metric-label mt-1">Campus Events</span>
            </div>
            <div className="flex flex-col items-center sm:items-start px-2 border-l border-slate-200">
              <span className="metric-number">{stats.exams}</span>
              <span className="metric-label mt-1">Exams Board</span>
            </div>
          </div>

          {/* Premium Featured Spot (Only visible when notice boards exist and active) */}
          {featuredNotice && !loading && !error && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm overflow-hidden hover:border-slate-300 transition-all duration-200">
              <div className="flex flex-col lg:flex-row gap-6">
                
                {/* LEFT Side: Institutional Image representation */}
                <div className="w-full lg:w-2/5 aspect-video bg-slate-50 rounded-xl overflow-hidden relative shrink-0">
                  <img
                    src={getCategoryImages(featuredNotice.category, featuredNotice.image).local}
                    alt="Featured Notice"
                    className="w-full h-full object-cover rounded-xl"
                    loading="lazy"
                    onError={(e) => {
                      // fallback nicely if Unsplash path doesn't resolve
                      const paths = getCategoryImages(featuredNotice.category, featuredNotice.image);
                      if (e.currentTarget.src !== paths.fallback) {
                        e.currentTarget.src = paths.fallback;
                      }
                    }}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[9px] uppercase font-bold tracking-wider px-2 py-1 rounded shadow-sm flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Featured Spotlight</span>
                  </div>
                </div>

                {/* RIGHT Side: Typography announcement metadata */}
                <div className="flex-1 flex flex-col justify-between py-1 space-y-4">
                  <div className="space-y-2.5">
                    
                    {/* Highlight Badge */}
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        featuredNotice.priority === 'Urgent' 
                          ? 'bg-red-50 text-red-600 border border-red-100' 
                          : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                      }`}>
                        {featuredNotice.priority}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-xs font-semibold text-indigo-600">{featuredNotice.category}</span>
                    </div>

                    {/* Headline heading */}
                    <h3 
                      className="font-serif text-lg sm:text-xl font-bold text-slate-900 leading-snug tracking-tight hover:text-indigo-600 transition-colors duration-150 cursor-pointer" 
                      onClick={() => handleViewDetailsClick(featuredNotice)}
                    >
                      {featuredNotice.title}
                    </h3>

                    {/* Meta info date row */}
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Published: {new Date(featuredNotice.publishDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })}</span>
                    </div>

                    {/* Paragraph description */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 break-words">
                      {featuredNotice.body}
                    </p>
                  </div>

                  {/* Primary CTA and Actions triggers */}
                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      onClick={() => handleViewDetailsClick(featuredNotice)}
                      className="inline-flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors duration-150 shadow-sm cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleEditClick(featuredNotice)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors duration-150 cursor-pointer"
                      >
                        Edit
                      </button>
                      <span className="text-slate-200">|</span>
                      <button 
                        onClick={() => handleDeleteClick(featuredNotice.id)}
                        className="text-xs font-semibold text-slate-400 hover:text-red-600 transition-colors duration-150 cursor-pointer"
                      >
                        Delete Notice
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </section>
          )}

          {/* Filters and Search Integrated toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
            
            {/* Dynamic Search Box */}
            <div className="relative flex-grow max-w-md">
              <input
                type="text"
                placeholder="Search board by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-colors duration-150"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px] font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Select Dropdown Alignment */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden md:flex">
                <SlidersHorizontal className="w-3 h-3" />
                <span>Filters</span>
              </div>

              {/* Category selector */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer transition-colors duration-150"
              >
                <option value="All">All Categories</option>
                <option value="General">General</option>
                <option value="Exam">Exam</option>
                <option value="Event">Event</option>
              </select>

              {/* Priority selector */}
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer transition-colors duration-150"
              >
                <option value="All">All Priorities</option>
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent Only</option>
              </select>
            </div>

          </div>

          {/* Notices List/Table Hybrid Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">All Announcements</h3>
              <span className="text-xs text-slate-500 font-semibold">{filteredNotices.length} items found</span>
            </div>

            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-lg mx-auto animate-in">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <FolderLock className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Failed to Load Announcements</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">{error}</p>
                <button
                  onClick={() => loadNotices()}
                  className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors duration-150 shadow-sm cursor-pointer"
                >
                  Retry Connection
                </button>
              </div>
            ) : filteredNotices.length === 0 ? (
              searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedPriority !== 'All' ? (
                <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-lg mx-auto animate-in">
                  <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">No Match Found</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    We couldn't find any announcements matching your current filter specifications.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setSelectedPriority('All');
                    }}
                    className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <EmptyState onAddClick={handleAddClick} />
              )
            ) : (
              /* Enterprise List Hybrid - Styled using clean rows with alternate subtle shading */
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden shadow-sm animate-in">
                {filteredNotices.map((notice) => (
                  <NoticeCard
                    key={notice.id}
                    notice={notice}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                    onViewDetails={handleViewDetailsClick}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Simple Pagination Footer Section */}
          {!loading && filteredNotices.length > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
              <p>Showing 1 to {filteredNotices.length} of {filteredNotices.length} notices</p>
              <div className="flex items-center gap-1">
                <button className="p-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-50" disabled>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="px-2.5 py-1 rounded-md bg-indigo-600 text-white font-bold text-[11px]" disabled>1</button>
                <button className="p-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-600 disabled:opacity-50" disabled>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Footer Contacts Details Panel for Mobile views */}
          <div className="md:hidden p-4 bg-white border border-slate-200 rounded-xl text-xs space-y-3">
            <p className="font-bold text-slate-800">Contact Administration Office</p>
            <div className="space-y-2 text-slate-600 text-[11px]">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>admin@rgcet.edu.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>+91 12345 67890</span>
              </div>
            </div>
          </div>

        </main>
      </div>


      {/* 1. VIEW NOTICE DETAILS MODAL (Premium Stripe-like modal display) */}
      {isDetailsModalOpen && detailedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsDetailsModalOpen(false)}
          />
          {/* Panel Container */}
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200/80 animate-in max-h-[90vh] flex flex-col">
            
            {/* Upper Showcase Banner */}
            <div className="relative aspect-video w-full bg-slate-50 shrink-0">
              <img
                src={getCategoryImages(detailedNotice.category, detailedNotice.image).local}
                alt={detailedNotice.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const paths = getCategoryImages(detailedNotice!.category, detailedNotice!.image);
                  if (e.currentTarget.src !== paths.fallback) {
                    e.currentTarget.src = paths.fallback;
                  }
                }}
              />
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 bg-slate-900/40 hover:bg-slate-900/60 text-white rounded-full transition-colors duration-150 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content section */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Badges metadata */}
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                  detailedNotice.priority === 'Urgent'
                    ? 'bg-red-50 text-red-600 border-red-100'
                    : 'bg-slate-50 text-slate-500 border-slate-200/80'
                }`}>
                  {detailedNotice.priority}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-semibold text-indigo-600">{detailedNotice.category}</span>
                <span className="text-slate-300">•</span>
                <div className="flex items-center gap-1 text-slate-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {new Date(detailedNotice.publishDate).toLocaleDateString('en-GB', { 
                      day: '2-digit', 
                      month: 'short', 
                      year: 'numeric',
                      timeZone: 'UTC'
                    })}
                  </span>
                </div>
              </div>

              {/* Title heading */}
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                {detailedNotice.title}
              </h3>

              {/* Paragraph content body */}
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap break-words font-normal">
                {detailedNotice.body}
              </p>
            </div>

            {/* Sticky Actions Footer */}
            <div className="bg-slate-50 border-t border-slate-150 px-6 py-4 flex items-center justify-between shrink-0">
              <button
                onClick={() => {
                  setIsDetailsModalOpen(false);
                  handleDeleteClick(detailedNotice.id);
                }}
                className="text-xs font-semibold text-slate-400 hover:text-red-600 transition-colors duration-150 cursor-pointer"
              >
                Delete Notice
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer"
                >
                  Close View
                </button>
                <button
                  onClick={() => {
                    setIsDetailsModalOpen(false);
                    handleEditClick(detailedNotice);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer shadow-sm"
                >
                  Edit Notice
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. SETTINGS PLACEHOLDER MODAL (Coming Soon announcement view) */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsSettingsModalOpen(false)}
          />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 border border-slate-200/80 animate-in">
            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto">
                <Settings className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900">Settings Coming Soon</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  This system module is currently being optimized for high-capacity school administration and will be available in an upcoming portal deployment.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors duration-150 shadow-sm cursor-pointer"
                >
                  Acknowledge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reusable Form Modal (Create and Edit Notice) */}
      <NoticeFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        notice={selectedNotice}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />

      {/* Non-blocking Toast Alerts Container */}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  );
}
