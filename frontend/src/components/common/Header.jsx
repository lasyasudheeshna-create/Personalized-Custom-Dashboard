import React from 'react';
import { Building2, ChevronDown, Menu, Sun, Moon } from 'lucide-react';

export function Header({
  onOpenMenu,
  activePage = 'overview',
  onSelectPage,
  theme = 'dark',
  onChangeTheme,
}) {
  const isLight = theme === 'light';

  return (
    <header
      className={`sticky top-0 z-40 border-b px-4 sm:px-6 py-2.5 shadow-sm transition-colors duration-200 ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900'
          : 'bg-[#091226] border-[#162447] text-white'
      }`}
    >
      <div className="flex items-center justify-between gap-4 w-full">
        {/* Left Section: Hamburger Menu Button + BuildIQ Logo & Brand Name */}
        <div className="flex items-center gap-3 shrink-0">
          {typeof onOpenMenu === 'function' && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
              title="Open menu (Overview / Demo Room)"
              className={`p-2 rounded-xl border transition cursor-pointer shadow-xs ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border-slate-200'
                  : 'bg-[#0e1c3a] hover:bg-[#162b57] text-slate-200 hover:text-white border-[#1d3363]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`font-bold text-base tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                BuildIQ
              </span>
              <span
                className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${
                  isLight
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-[#0e224d] text-blue-400 border-blue-800/80'
                }`}
              >
                BIMS
              </span>
            </div>
            <p className={`text-[11px] font-medium hidden sm:block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Smart Building Intelligence
            </p>
          </div>
        </div>

        {/* Center / Middle Section: Dashboard heading + Quick Overview/Demo Switcher */}
        <div className="flex-1 flex items-center justify-center gap-3 text-center px-2">
          <h1
            className={`text-base sm:text-xl lg:text-2xl font-extrabold tracking-wide whitespace-nowrap ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            Personalized Dashboard
          </h1>
          {typeof onSelectPage === 'function' && (
            <div
              role="group"
              aria-label="Dashboard view switcher"
              className={`flex items-center p-0.5 rounded-full border transition-colors ${
                isLight
                  ? 'bg-slate-100 border-slate-200'
                  : 'bg-[#0d1832] border-[#1d3261]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage('overview')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  activePage !== 'demo'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => onSelectPage('demo')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  activePage === 'demo'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                }`}
              >
                Demo Room
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Background Theme Toggle (Light / Dark) + User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {typeof onChangeTheme === 'function' && (
            <div
              role="group"
              aria-label="Background theme switcher"
              className={`flex items-center p-0.5 rounded-full border transition-colors ${
                isLight
                  ? 'bg-slate-100 border-slate-200'
                  : 'bg-[#0d1832] border-[#1d3261]'
              }`}
            >
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                aria-pressed={isLight}
                title="Switch to Light background"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  isLight
                    ? 'bg-white text-amber-600 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                aria-pressed={!isLight}
                title="Switch to Dark background"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  !isLight
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dark</span>
              </button>
            </div>
          )}

          <div className={`flex items-center gap-2 pl-2 border-l ${isLight ? 'border-slate-200' : 'border-[#1b2f5c]'}`}>
            <div className="relative">
              <div
                className={`w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-600 text-white font-semibold text-xs flex items-center justify-center shadow-xs ring-2 ${
                  isLight ? 'ring-blue-100' : 'ring-[#1b2f5c]'
                }`}
              >
                AM
              </div>
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ${
                  isLight ? 'ring-white' : 'ring-[#091226]'
                }`}
              ></span>
            </div>

            <div className="hidden 2xl:block text-left">
              <div className={`text-xs font-semibold leading-tight ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                Alex Morgan
              </div>
              <div className="text-[10px] text-slate-400 leading-tight">Building Ops Lead</div>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden 2xl:block" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
