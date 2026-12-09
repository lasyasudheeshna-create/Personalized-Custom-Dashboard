import React, { useCallback, useState } from 'react';
import Header from './components/common/Header';
import BuildingWorkspace2D from './components/workspace/BuildingWorkspace2D';
import AddDeviceModal from './components/workspace/AddDeviceModal';
import AddRoomModal from './components/workspace/AddRoomModal';
import useBuildingData from './hooks/useBuildingData';

export function App() {
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [roomToOpenId, setRoomToOpenId] = useState(null);
  const handleRoomOpened = useCallback(() => setRoomToOpenId(null), []);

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

  return (
    <div className="flex flex-col h-screen w-screen bg-[#060d1f] text-slate-100 overflow-hidden font-sans">
      {/* 1. Header */}
      <Header />

      {/* 2. Main Large Central 2D Customization Workspace */}
      <main className="flex-1 p-3 sm:p-5 overflow-hidden flex flex-col min-h-0 bg-[#060d1f]">
        <BuildingWorkspace2D
          floor={activeFloor}
          selectedZone={selectedZone}
          preferences={preferences}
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
