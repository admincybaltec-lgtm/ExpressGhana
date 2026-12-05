import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Plane, Helicopter, Car, LogOut, Briefcase, User, Truck, Shield, Download, MonitorSmartphone, Package } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

const navItems = [
  { label: 'Private Jets', href: '/jets', icon: Helicopter },
  { label: 'Helicopters', href: '/helicopters', icon: Helicopter },
  { label: 'Vehicles', href: '/vehicles', icon: Car },
  { label: 'Freight & Cargo', href: '/freight', icon: Truck },
  { label: 'Airport Pickups', href: '/pickups', icon: Car },
  { label: 'B2B Shop', href: '/b2b-shop', icon: Package },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDev, setIsDev] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isInWebAppiOS = (window.navigator as any).standalone === true;
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    setIsDev(isLocalhost);

    if (isStandalone || isInWebAppiOS) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallButton(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt && !isDev) return;

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        setShowInstallButton(false);
        setDeferredPrompt(null);
      }
    } else if (isDev) {
      // Development mode: show manual install instructions
      alert('To install on localhost:\n\n1. Open Chrome DevTools (F12)\n2. Go to Application tab → Manifest\n3. Click "Add to home screen" or use the browser menu\n\nOn mobile: Use browser menu → "Add to Home Screen"');
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/95 shadow-sm shadow-slate-900/5 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[4.5rem] items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-slate-950 text-white shadow-md shadow-slate-900/20">
                <Plane className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Express<span className="text-brand-700"> Ghana</span></span>
            </Link>

            <div className="hidden items-center gap-1 xl:flex">
              {navItems.filter((item) => item.href !== '/pickups').map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
                >
                  {item.label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
                >
                  <Shield className="w-4 h-4" /> Admin
                </Link>
              )}
            </div>

            <div className="hidden items-center gap-3 xl:flex">
              {user ? (
                <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                  <div className="hidden md:block text-right">
                    <span className="block max-w-32 truncate text-sm font-semibold text-gray-900">{user.name}</span>
                    <span className="block text-xs capitalize text-gray-500">{user.role}</span>
                  </div>
                  <Link to="/bookings" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-800">
                    <Briefcase className="h-4 w-4" /> Bookings
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-800">Log in</Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-brand-800 active:scale-95"
                  >
                    Create account
                  </Link>
                </>
              )}
              {!isInstalled && (showInstallButton || isDev) && (
                <button
                  onClick={handleInstall}
                  className="flex items-center gap-2 rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-brand-800 active:scale-95"
                  aria-label="Install Express Ghana app"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Install App</span>
                  <MonitorSmartphone className="h-4 w-4 sm:hidden" />
                </button>
              )}
            </div>

            <button
              className="flex items-center rounded-xl p-2.5 text-gray-700 transition hover:bg-gray-100 hover:text-brand-800 xl:hidden"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div id="mobile-navigation" className="border-t border-gray-200 bg-white shadow-xl xl:hidden">
          <nav className="mx-auto grid max-w-7xl grid-cols-1 gap-1 px-4 py-4 sm:grid-cols-2 sm:px-6">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => { navigate(item.href); setOpen(false); }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <item.icon className="h-5 w-5 text-brand-700" />
                {item.label}
              </button>
            ))}
            {user && (
              <button
                onClick={() => { navigate('/bookings'); setOpen(false); }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <Briefcase className="h-5 w-5 text-brand-700" /> My bookings
              </button>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <Shield className="h-5 w-5 text-brand-700" /> Admin dashboard
              </Link>
            )}
            {!isInstalled && (showInstallButton || isDev) && (
              <button
                onClick={() => { handleInstall(); setOpen(false); }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-white bg-brand-700 transition-colors hover:bg-brand-800"
              >
                <Download className="h-5 w-5 text-white" />
                <MonitorSmartphone className="h-5 w-5 text-white" />
                <span>Install App</span>
              </button>
            )}
          </nav>
          <div className="border-t border-gray-100 bg-gray-50 px-4 py-4 sm:px-6">
            {user ? (
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-800"><User className="h-5 w-5" /></span>
                  <div>
                    <span className="block text-sm font-semibold text-gray-900">{user.name}</span>
                    <span className="block text-xs capitalize text-gray-500">{user.role}</span>
                  </div>
                </div>
                <button onClick={() => { logout(); setOpen(false); }} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-white hover:text-gray-900">
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </div>
            ) : (
              <div className="mx-auto flex max-w-7xl gap-3">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-100">Log in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-800">Create account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
