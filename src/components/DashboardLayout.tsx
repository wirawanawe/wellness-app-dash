'use client';
import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, UserCog, UserCheck, Building2, Beaker, FileText, Settings, LogOut, AlertCircle, MessageSquare, Sun, Moon } from 'lucide-react';
import Modal from '@/components/Modal';
import { useTheme } from '@/components/ThemeProvider';

const MENU_ITEMS = [
  { role: 'admin',      path: '/admin/companies', icon: Building2, label: 'Perusahaan' },
  { role: 'admin',      path: '/admin/doctors',   icon: UserCog,   label: 'Data Dokter' },
  { role: 'admin',      path: '/admin/employees', icon: Users,     label: 'Data Karyawan' },
  { role: 'admin',      path: '/admin/users',     icon: UserCheck, label: 'User Aplikasi' },
  { role: 'admin',      path: '/admin/settings/ui',  icon: Settings,  label: 'UI Config' },
  { role: 'admin',      path: '/admin/settings/ads', icon: FileText,    label: 'Manajemen Iklan' },
  { role: 'admin',      path: '/admin/settings/smtp', icon: Settings,  label: 'SMTP Settings' },
  { role: 'dokter',     path: '/doctor/patients',    icon: Users,     label: 'Daftar Pasien' },
  { role: 'dokter',     path: '/doctor/lab-requests', icon: Beaker, label: 'Permintaan Lab' },
  { role: 'dokter',     path: '/doctor/chat',        icon: MessageSquare, label: 'Chat Pasien' },
  { role: 'management', path: '/management/reports', icon: LayoutDashboard, label: 'Overview Reports' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated' && !isLoggingOut) {
      setShowSessionModal(true);
    }
  }, [status, isLoggingOut]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut({ redirect: false });
    window.location.href = '/login';
  };

  const handleRedirectLogin = () => {
    window.location.href = '/login';
  };
  const user = session?.user as any;
  const role = user?.role as string;
  const menus = MENU_ITEMS.filter((m) => m.role === role || role === 'admin'); // admin sees all

  return (
    <div className="min-h-screen flex text-slate-200">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-900/50 flex flex-col hidden md:flex">
        <div className="min-h-16 py-3 flex items-center gap-2.5 px-4 border-b border-slate-800/80">
          <div className="bg-white rounded-lg p-1 flex items-center justify-center flex-shrink-0 shadow-sm">
            <img
              src="/logo-phc.png"
              alt="Doctor PHC Indonesia"
              className="h-8 w-auto object-contain"
            />
          </div>
          <span className="font-bold text-white text-sm leading-tight tracking-wide">
            Wellness App Dashboard
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 mt-4">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">
              {role === 'dokter' ? 'Portal Dokter' : role === 'admin' ? 'Super Admin' : 'Manajemen'}
            </div>
            <div className="space-y-1">
              {menus.filter(m => !m.path.includes('/settings/')).map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`sidebar-link ${pathname.startsWith(item.path) ? 'active' : ''}`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {role === 'admin' && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">
                Settings
              </div>
              <div className="space-y-1">
                {menus.filter(m => m.path.includes('/settings/')).map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`sidebar-link ${pathname.startsWith(item.path) ? 'active' : ''}`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-800/80">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-sm font-bold border border-indigo-500/20">
              {user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-slate-400 hover:text-white transition-colors border border-slate-800 hover:bg-slate-800 rounded-lg"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-800/80 bg-slate-900/30 flex items-center justify-between px-8 border-l border-transparent">
          <span className="font-semibold text-white">
            {menus.find(m => pathname.startsWith(m.path))?.label || 'Dashboard'}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            className="theme-toggle-btn flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Mode Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-500" />
                <span>Mode Gelap</span>
              </>
            )}
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-8 main-content fade-in">
          {children}
        </div>
      </main>

      <Modal 
        isOpen={showSessionModal} 
        onClose={handleRedirectLogin} 
        title="Sesi Berakhir"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
            <AlertCircle className="w-8 h-8" />
          </div>
          <p className="text-slate-300">
            Sesi Anda telah berakhir. Silakan klik OK untuk kembali ke halaman login.
          </p>
          <button 
            onClick={handleRedirectLogin}
            className="btn-indigo w-full py-3"
          >
            OKE
          </button>
        </div>
      </Modal>
    </div>
  );
}
