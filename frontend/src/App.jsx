import React, { useCallback, useState } from 'react';
import Header from './components/common/Header';
import HamburgerDrawer from './components/common/HamburgerDrawer';
import BuildingWorkspace2D from './components/workspace/BuildingWorkspace2D';
import DemoRoomLabVIEW from './components/labview/DemoRoomLabVIEW';
import AddDeviceModal from './components/workspace/AddDeviceModal';
import AddRoomModal from './components/workspace/AddRoomModal';
import useBuildingData from './hooks/useBuildingData';

export function App() {
  const [activePage, setActivePage] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('page');
      if (p === 'demo') return 'demo';
    }
    return 'overview';
  });
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('buildiq_bg_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      const p = new URLSearchParams(window.location.search).get('page');
      if (p === 'demo') return 'light';
    }
    return 'dark';
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [roomToOpenId, setRoomToOpenId] = useState(null);
  const handleRoomOpened = useCallback(() => setRoomToOpenId(null), []);

  const handleSelectOverview = useCallback(() => {
    setActivePage('overview');
    setRoomToOpenId('overview');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('page');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleSelectDemoRoom = useCallback(() => {
    setActivePage('demo');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('page', 'demo');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  // Hook connecting React to FastAPI backend via Axios (defaulting to the SCRC ground floor)
  const {
    preferences,
    updatePreferences,
    activeFloor,
    selectedZone,
    setSelectedZone,
    addRoom,
    addDevice,
    deleteAppliance,
    toggleAppliance,
    setAllAppliances,
    placeAppliance,
    removeAppliance,
    moveAppliance,
    resetAllToAvailable,
  } = useBuildingData('floor-1');

  const handleSelectOverviewSynced = useCallback(() => {
    setSelectedZone(null);
    handleSelectOverview();
  }, [setSelectedZone, handleSelectOverview]);

  const handleSelectRoomFromMenu = useCallback(
    (zone) => {
      setActivePage('overview');
      setSelectedZone(zone);
      setRoomToOpenId(zone.id);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('page');
        window.history.replaceState({}, '', url.toString());
      }
    },
    [setSelectedZone]
  );

  const handleChangeTheme = useCallback(
    (nextTheme) => {
      if (nextTheme !== 'light' && nextTheme !== 'dark') return;
      setTheme(nextTheme);
      if (typeof window !== 'undefined') {
        localStorage.setItem('buildiq_bg_theme', nextTheme);
      }
    },
    []
  );

  const activeSection =
    activePage === 'demo' ? 'demo' : selectedZone?.id ? selectedZone.id : 'overview';

  const isLightTheme = theme === 'light';

  return (
    <div
      className={`flex flex-col h-screen w-screen overflow-hidden font-sans transition-colors duration-200 ${
        isLightTheme ? 'bg-[#f1f5fa] text-slate-900' : 'bg-[#060d1f] text-slate-100'
      }`}
    >
      {/* 1. Header with Hamburger Trigger + Top Light/Dark Background Switcher */}
      <Header
        onOpenMenu={() => setIsMenuOpen((prev) => !prev)}
        activePage={activePage}
        onSelectPage={(page) => (page === 'demo' ? handleSelectDemoRoom() : handleSelectOverviewSynced())}
        theme={theme}
        onChangeTheme={handleChangeTheme}
      />

      {/* Hamburger Navigation Drawer (Overview / Demo Room / Rooms) */}
      <HamburgerDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeSection={activeSection}
        zones={activeFloor?.zones || []}
        onSelectOverview={handleSelectOverviewSynced}
        onSelectDemoRoom={handleSelectDemoRoom}
        onSelectZone={handleSelectRoomFromMenu}
      />

      {/* 2. Main Large Central Workspace */}
      <main
        className={`flex-1 overflow-hidden flex flex-col min-h-0 transition-colors duration-200 ${
          activePage === 'demo'
            ? isLightTheme
              ? 'p-0 bg-[#f1f5fa]'
              : 'p-0 bg-[#060d1f]'
            : isLightTheme
              ? 'p-3 sm:p-5 bg-[#f1f5fa]'
              : 'p-3 sm:p-5 bg-[#060d1f]'
        }`}
      >
        {activePage === 'demo' ? (
          <DemoRoomLabVIEW theme={theme} />
        ) : (
          <BuildingWorkspace2D
            floor={activeFloor}
            selectedZone={selectedZone}
            preferences={preferences}
            theme={theme}
            onUpdatePreferences={updatePreferences}
            onSelectZone={setSelectedZone}
            onToggleAppliance={toggleAppliance}
            onSetAllAppliances={setAllAppliances}
            onPlaceAppliance={placeAppliance}
            onRemoveAppliance={removeAppliance}
            onMoveAppliance={moveAppliance}
            onDeleteAppliance={deleteAppliance}
            onResetAllToAvailable={resetAllToAvailable}
            onOpenAddDevice={() => setIsAddDeviceOpen(true)}
            onOpenAddRoom={() => setIsAddRoomOpen(true)}
            roomToOpenId={roomToOpenId}
            onRoomOpened={handleRoomOpened}
          />
        )}
      </main>

      {/* 3. Add Device Modal */}
      <AddDeviceModal
        isOpen={isAddDeviceOpen}
        onClose={() => setIsAddDeviceOpen(false)}
        zones={activeFloor?.zones || []}
        activeFloorName={activeFloor?.name || 'SCRC Building'}
        onAddDevice={addDevice}
      />

      <AddRoomModal
        isOpen={isAddRoomOpen}
        onClose={() => setIsAddRoomOpen(false)}
        activeFloorName={activeFloor?.name || 'Building'}
        onAddRoom={async (name, layoutFile) => {
          const room = await addRoom(name, layoutFile);
          setRoomToOpenId(room.id);
          return room;
        }}
      />
    </div>
  );
}

export default App;
