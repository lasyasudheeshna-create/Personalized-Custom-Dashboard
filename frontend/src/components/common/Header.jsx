import React from 'react';
import { Building2, ChevronDown } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-[#091226] border-b border-[#162447] px-4 sm:px-6 py-2.5 shadow-md">
      <div className="flex items-center justify-between gap-4 w-full">
        {/* Left Section: BuildIQ Logo & Brand Name */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base text-white tracking-tight">BuildIQ</span>
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#0e224d] text-blue-400 border border-blue-800/80">
                BIMS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">Smart Building Intelligence</p>
          </div>
        </div>

        {/* Center / Middle Section: Dashboard heading */}
        <div className="flex-1 flex items-center justify-center text-center px-2">
          <h1 className="text-base sm:text-xl lg:text-2xl font-extrabold text-white tracking-wide whitespace-nowrap">
            Personalized Dashboard
          </h1>
        </div>

        {/* Right Section: User Profile */}
        <div className="flex items-center shrink-0">
          <div className="flex items-center gap-2 pl-2 border-l border-[#1b2f5c]">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-600 text-white font-semibold text-xs flex items-center justify-center shadow-xs ring-2 ring-[#1b2f5c]">
                AM
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#091226]"></span>
            </div>

            <div className="hidden 2xl:block text-left">
              <div className="text-xs font-semibold text-slate-200 leading-tight">Alex Morgan</div>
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
