import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Home as HomeIcon,
  Sparkles,
  User,
  Wallet,
  Bell,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ShieldCheck,
  MapPin,
  Search,
  Gift,
  ShoppingBag,
  ClipboardList
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, customer, wallet, notifications, isAdmin, signOut, markNotificationsRead } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const isActive = (path: string) => location.pathname === path;

  // Custom golden crest logo SVG
  const GoldenCrestLogo = () => (
    <div className="relative flex-shrink-0 flex items-center justify-center">
      <svg className="w-8 h-8 text-[#d4af37] dark:text-[#f3cd68]" viewBox="0 0 100 100" fill="none" stroke="currentColor">
        <circle cx="50" cy="50" r="44" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="38" strokeWidth="1" strokeDasharray="3 3" />
        <path 
          d="M50 20 L53 38 L70 38 L56 48 L62 66 L50 56 L38 66 L44 48 L30 38 L47 38 Z" 
          fill="currentColor" 
        />
      </svg>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F3] text-primary-950 dark:bg-[#12100e] dark:text-[#f4f1eb] transition-colors duration-250 pb-16 md:pb-0 relative overflow-x-hidden">
      
      {/* Background Blurry Mesh Orbs to power glassmorphism */}
      <div className="fixed -top-48 -right-48 w-[500px] h-[500px] rounded-full bg-gold-400/15 dark:bg-gold-500/10 blur-[130px] pointer-events-none z-0"></div>
      <div className="fixed -bottom-48 -left-48 w-[500px] h-[500px] rounded-full bg-primary-400/15 dark:bg-primary-900/10 blur-[130px] pointer-events-none z-0"></div>

      {/* 2. Main Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-primary-200/40 glass-navbar shadow-sm">
        
        {/* Mobile Header - Consolidated Single Row for a cleaner, compact visual layout */}
        <div className="flex md:hidden items-center justify-between px-4 py-2 border-b border-primary-100/50 dark:border-primary-900/15 relative z-10">
          <Link to="/" className="flex items-center gap-2 text-left">
            <GoldenCrestLogo />
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tight text-primary-900 dark:text-white leading-none">
                Beauty Point
              </span>
              <span className="text-[7.5px] text-primary-400 uppercase tracking-widest font-black leading-none mt-0.5">
                EST. 2026
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {/* Location Pill */}
            <div className="flex items-center gap-1 px-2.5 py-1 bg-primary-100/60 dark:bg-primary-955/30 rounded-full border border-primary-250/10">
              <MapPin className="w-3 h-3 text-primary-700" />
              <span className="text-[9px] font-bold text-primary-900 dark:text-white">WB, India</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => {
                setNotifDropdownOpen(!notifDropdownOpen);
                if (!notifDropdownOpen && unreadCount > 0) markNotificationsRead();
              }}
              className="p-1.5 rounded-full bg-white/60 dark:bg-primary-950/40 border border-primary-250/20 text-primary-700 dark:text-primary-300 relative"
            >
              <Bell className="w-3.5 h-3.5" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#d4af37] rounded-full"></span>
              )}
            </button>

            {/* User Profile Pill */}
            <Link to={user ? "/profile" : "/login"}>
              <div className="w-7.5 h-7.5 rounded-full border border-primary-250/30 overflow-hidden flex items-center justify-center bg-primary-100/80">
                {customer?.profile_picture_url ? (
                  <img src={customer.profile_picture_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4 text-primary-655" />
                )}
              </div>
            </Link>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 items-center justify-between relative z-10">
          
          {/* Logo with crest */}
          <Link to="/" className="flex items-center gap-2 text-left">
            <GoldenCrestLogo />
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-primary-950 dark:text-white">
                Beauty Point
              </span>
              <span className="text-[7.5px] text-primary-400 uppercase tracking-widest font-black leading-none mt-0.5">
                EST. 2026 • PREMIUM COLLECTION
              </span>
            </div>
          </Link>

          {/* Desktop Search Bar */}
          <div className="hidden md:block w-96 relative mx-4">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-primary-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search luxury skincare, lip tints, fragrances..."
              onClick={() => { if (location.pathname !== '/') navigate('/'); }}
              className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-primary-950/20 border border-primary-250/50 dark:border-primary-900/40 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-[#d4af37]/35 focus:border-[#d4af37] dark:text-white backdrop-blur-sm"
            />
          </div>

          {/* Right Desktop Controls */}
          <div className="hidden md:flex items-center gap-3">
            
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full text-primary-500 hover:bg-white/60 dark:hover:bg-primary-900/45 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Bell */}
            {user && !isAdmin && (
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifDropdownOpen(!notifDropdownOpen);
                    if (!notifDropdownOpen && unreadCount > 0) markNotificationsRead();
                  }}
                  className="p-2 rounded-full text-primary-500 hover:bg-white/60 dark:hover:bg-primary-900/45 transition-colors relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-primary-800 text-white text-[8px] font-black rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications dropdown popover */}
                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl glass-card overflow-hidden z-50">
                    <div className="p-3.5 border-b border-primary-100/50 dark:border-primary-900/35 flex items-center justify-between">
                      <span className="font-bold text-xs uppercase tracking-wider text-primary-950 dark:text-white">Announcements</span>
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y divide-primary-100/30 dark:divide-primary-900/10">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-primary-400">No new alerts</div>
                      ) : (
                        notifications.map((notif) => (
                          <div key={notif.id} className="p-3 text-left">
                            <span className="font-bold text-xs text-primary-900 dark:text-white block">{notif.title}</span>
                            <p className="text-[10px] text-primary-600 dark:text-primary-405 mt-0.5">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile Button */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-primary-250/50 dark:border-primary-900/30">
                <Link
                  to="/profile"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-50/60 hover:bg-rose-100/70 dark:bg-rose-950/15 dark:hover:bg-rose-900/20 border border-rose-150/40 dark:border-rose-900/30 text-rose-700 dark:text-rose-455 rounded-full text-xs font-black transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[80px] truncate">{customer?.full_name?.split(' ')[0] || 'Profile'}</span>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary-850 hover:bg-primary-750 text-white text-xs font-bold rounded-full border border-white/10"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Admin
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="p-1.5 bg-primary-100/60 hover:bg-primary-800 hover:text-white dark:bg-primary-900 dark:hover:bg-primary-850 rounded-full transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 pl-2 border-l border-primary-250/50 dark:border-primary-900/30">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-bold text-primary-700 hover:text-primary-950 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 bg-primary-800 hover:bg-primary-700 text-white text-xs font-bold rounded-full shadow-sm transition-colors"
                >
                  Join Now
                </Link>
              </div>
            )}

          </div>
        </div>

        {/* Desktop Admin Bar */}
        {user && isAdmin && (
          <div className="hidden md:flex bg-white/40 dark:bg-black/20 border-t border-primary-200/40 dark:border-primary-900/25 py-2 px-8 justify-center gap-6 text-xs font-bold backdrop-blur-sm relative z-10">
            <Link to="/admin/dashboard" className="hover:text-primary-850 dark:hover:text-white">Admin Dashboard</Link>
            <Link to="/admin/customers" className="hover:text-primary-850 dark:hover:text-white">Customers</Link>
            <Link to="/admin/products" className="hover:text-primary-850 dark:hover:text-white">Manage Catalog</Link>
            <Link to="/admin/transactions" className="hover:text-primary-850 dark:hover:text-white">Ledger Logs</Link>
            <Link to="/admin/settings" className="hover:text-primary-850 dark:hover:text-white">Store Configurations</Link>
          </div>
        )}

      </header>

      {/* Main Body */}
      <main className="flex-grow flex flex-col relative z-10">
        {children}
      </main>

      {/* 3. Mobile Bottom Tab Bar Dock (Matches reference floating pill dock layout exactly) */}
      <div className="md:hidden fixed bottom-5 left-5 right-5 z-50 bg-[#201d1b] border border-white/10 px-3 py-2 flex justify-around items-center rounded-full shadow-2xl backdrop-blur-md">
        {/* Tab 1: Home */}
        <Link 
          to="/" 
          className={isActive('/') 
            ? "w-11 h-11 rounded-full bg-white text-[#201d1b] flex items-center justify-center shadow-md transition-all duration-300"
            : "w-11 h-11 rounded-full text-white/40 hover:text-white flex items-center justify-center transition-all duration-300"
          }
        >
          <HomeIcon className="w-5 h-5" />
        </Link>

        {/* Tab 2: Catalog / Shopping Bag */}
        <Link 
          to="/products" 
          className={isActive('/products') 
            ? "w-11 h-11 rounded-full bg-white text-[#201d1b] flex items-center justify-center shadow-md transition-all duration-300"
            : "w-11 h-11 rounded-full text-white/40 hover:text-white flex items-center justify-center transition-all duration-300"
          }
        >
          <ShoppingBag className="w-5 h-5" />
        </Link>

        {/* Tab 3: Rewards/Gift */}
        <Link 
          to="/wallet" 
          className={isActive('/wallet') 
            ? "w-11 h-11 rounded-full bg-white text-[#201d1b] flex items-center justify-center shadow-md transition-all duration-300"
            : "w-11 h-11 rounded-full text-white/40 hover:text-white flex items-center justify-center transition-all duration-300"
          }
        >
          <Gift className="w-5 h-5" />
        </Link>

        {/* Tab 4: Loyalty Dashboard (Matches Clipboard list icon) */}
        <Link 
          to="/dashboard" 
          className={isActive('/dashboard') 
            ? "w-11 h-11 rounded-full bg-white text-[#201d1b] flex items-center justify-center shadow-md transition-all duration-300"
            : "w-11 h-11 rounded-full text-white/40 hover:text-white flex items-center justify-center transition-all duration-300"
          }
        >
          <ClipboardList className="w-5 h-5" />
        </Link>

        {/* Tab 5: Profile */}
        <Link 
          to="/profile" 
          className={isActive('/profile') 
            ? "w-11 h-11 rounded-full bg-white text-[#201d1b] flex items-center justify-center shadow-md transition-all duration-300"
            : "w-11 h-11 rounded-full text-white/40 hover:text-white flex items-center justify-center transition-all duration-300"
          }
        >
          <User className="w-5 h-5" />
        </Link>
      </div>

      {/* Footer */}
      <footer className="hidden md:block bg-white/20 dark:bg-black/10 border-t border-primary-200/35 dark:border-primary-900/25 text-primary-500 py-10 mt-auto backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-left text-[11px] font-semibold">
          <div className="flex flex-col gap-2">
            <span className="font-extrabold text-primary-900 dark:text-white text-xs uppercase">Beauty Point</span>
            <p className="leading-relaxed">
              Your neighborhood premium cosmetics and beauty destination. Join our exclusive rewards program and earn coins with every offline store visit and purchase.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-extrabold text-primary-900 dark:text-white text-xs uppercase">Store Location</span>
            <span>New Barrackpur, Kolkata, West Bengal 700131</span>
            <span>Support: +91 98765 43210 | support@beautypoint.com</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-extrabold text-primary-900 dark:text-white text-xs uppercase">Loyalty System</span>
            <span>Earn 1 Coin for every ₹10 spent. Redeem coins at our store counter for free cosmetics.</span>
            <span>© {new Date().getFullYear()} Beauty Point. All Rights Reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
