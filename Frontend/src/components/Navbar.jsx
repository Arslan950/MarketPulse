import React, { useState } from 'react';
import { Search, Sun, Moon, LogOutIcon } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/AuthStore';

export function Navbar() {
  const logout = useAuthStore((state) => state.logout);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      navigate('/login');
    }
  };

  return <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between h-16 px-6 transition-colors duration-300 border-b bg-background border-border">
    {/* Logo */}
    <div className="flex items-center gap-2 min-w-[220px] hover:cursor-pointer" onClick={(e) => {
      e.preventDefault();
      navigate("/trend-command")
    }}>
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/20">
        <img src="/logo.png" alt="Logo" width={23} />
      </div>
      <span className="text-xl font-bold tracking-tight">
        <span className="text-emerald-500">Market</span>
        <span className="text-foreground">Pul$e</span>
      </span>
    </div>

    {/* Right Section */}
    <div className="flex items-center gap-3">
      {/* Theme Toggle */}
      <button onClick={toggleTheme} className="relative p-2 transition-colors rounded-xl hover:bg-secondary" aria-label="Toggle theme">
        <AnimatePresence mode="wait" initial={false}>
          {theme === 'dark' ? <motion.div key="sun" initial={{
            rotate: -90,
            opacity: 0,
            scale: 0.5
          }} animate={{
            rotate: 0,
            opacity: 1,
            scale: 1
          }} exit={{
            rotate: 90,
            opacity: 0,
            scale: 0.5
          }} transition={{
            duration: 0.2
          }}>
            <Sun className="w-5 h-5 text-amber-400" />
          </motion.div> : <motion.div key="moon" initial={{
            rotate: 90,
            opacity: 0,
            scale: 0.5
          }} animate={{
            rotate: 0,
            opacity: 1,
            scale: 1
          }} exit={{
            rotate: -90,
            opacity: 0,
            scale: 0.5
          }} transition={{
            duration: 0.2
          }}>
            <Moon className="w-5 h-5 text-indigo-500" />
          </motion.div>}
        </AnimatePresence>
      </button>

      <button title="Logout" onClick={handleLogout} disabled={isLoggingOut} className='flex items-center gap-x-1 bg-[#10b981] px-2 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 duration-300'>
        <LogOutIcon size={19} />
        {isLoggingOut ? 'Logging out...' : 'Logout'}
      </button>
    </div>
  </header>;
}