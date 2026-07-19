import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ThreeRoom from './components/ThreeRoom';
import { 
  WallId, 
  WallStyles, 
  DEFAULT_WALL_COLORS, 
  WallPatterns, 
  DEFAULT_WALL_PATTERNS, 
  WallPrint, 
  FurnitureItem, 
  FurnitureType, 
  RoomShape 
} from './types';
import { Sparkles, Image, CheckCircle, Smartphone } from 'lucide-react';
import { getSafeSpawnPosition, resolveMovementCollision } from './utils/collision';

export default function App() {
  // 1. APP STATES
  const [selectedWall, setSelectedWall] = useState<WallId | null>(null);
  const [wallStyles, setWallStyles] = useState<WallStyles>(DEFAULT_WALL_COLORS);
  const [wallPatterns, setWallPatterns] = useState<WallPatterns>(DEFAULT_WALL_PATTERNS);
  
  // House / Room shape and size states
  const [roomShape, setRoomShape] = useState<RoomShape>('square');
  const [customWidth, setCustomWidth] = useState<number>(6.0);
  const [customDepth, setCustomDepth] = useState<number>(6.0);
  
  // Starts empty as requested
  const [furniture, setFurniture] = useState<FurnitureItem[]>([]);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Compute dynamic physical boundaries based on chosen shape (Height always remains 3m)
  const roomWidth = roomShape === 'square' ? 5.0 : roomShape === 'rectangle' ? 7.0 : roomShape === 'lshape' ? 6.0 : customWidth;
  const roomDepth = roomShape === 'square' ? 5.0 : roomShape === 'rectangle' ? 4.0 : roomShape === 'lshape' ? 6.0 : customDepth;

  // Helper to trigger stylish actions
  const triggerToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  // Adjust coordinates of placed furniture so none are locked outside the new wall limit boundaries!
  const clampFurnitureToNewBoundaries = (w: number, d: number) => {
    const maxLimitX = w / 2 - 0.25;
    const maxLimitZ = d / 2 - 0.25;

    setFurniture((prev) => {
      const repositioned = prev.map((item) => ({
        ...item,
        position: [
          Math.max(-maxLimitX, Math.min(maxLimitX, item.position[0])),
          item.position[1],
          Math.max(-maxLimitZ, Math.min(maxLimitZ, item.position[2])),
        ] as [number, number, number],
      }));

      // Sequence resolution to make sure items do not overlap or glitch
      const resolved: FurnitureItem[] = [];
      for (const item of repositioned) {
        const result = resolveMovementCollision(item.id, { position: item.position }, resolved, w, d);
        resolved.push({
          ...item,
          position: (result.position || item.position) as [number, number, number],
          rotation: result.rotation !== undefined ? result.rotation : item.rotation,
        });
      }
      return resolved;
    });
  };

  // House shape change logic with item-alignment clamping
  const handleShapeChange = (newShape: RoomShape) => {
    setRoomShape(newShape);
    const w = newShape === 'square' ? 5.0 : newShape === 'rectangle' ? 7.0 : newShape === 'lshape' ? 6.0 : customWidth;
    const d = newShape === 'square' ? 5.0 : newShape === 'rectangle' ? 4.0 : newShape === 'lshape' ? 6.0 : customDepth;
    
    clampFurnitureToNewBoundaries(w, d);
    triggerToast(`Adjusted layout shape to ${newShape.toUpperCase()} (${w.toFixed(1)}m x ${d.toFixed(1)}m)`);
  };

  // Handler for custom room shape dimension changes via sliders
  const handleCustomDimensionsChange = (newWidth: number, newDepth: number) => {
    setCustomWidth(newWidth);
    setCustomDepth(newDepth);
    clampFurnitureToNewBoundaries(newWidth, newDepth);
  };

  // 2. CORE LOGIC ACTIONS
  const handleApplyColor = (color: string) => {
    if (!selectedWall) return;
    setWallStyles((prev) => ({
      ...prev,
      [selectedWall]: color,
    }));
    triggerToast(`Painted style updated: ${color}`);
  };

  // Applying Wallpaper Prints/Patterns
  const handleApplyPattern = (pattern: WallPrint) => {
    if (!selectedWall) return;
    setWallPatterns((prev) => ({
      ...prev,
      [selectedWall]: pattern,
    }));
    triggerToast(`Wallpaper pattern updated to: ${pattern}`);
  };

  // Preset addition of items from library
  const handleAddFurniture = (type: FurnitureType) => {
    const id = `${type}-${Date.now()}`;
    const nameMap: Record<FurnitureType, string> = {
      sofa: 'Sofa Comfort',
      chair: 'Cabin Accent Chair',
      table: 'Slender Tabletop',
      bed: 'Single Bedframe',
      desk: 'Office Desk Space',
      bookshelf: 'Modern Bookshelf',
      plant: 'Low-poly Houseplant',
      lamp: 'Minimal Floor Lamp',
      custom: 'Modular Custom Box',
    };

    // Calculate a safe, non-overlapping coordinate
    const safePosition = getSafeSpawnPosition(type, furniture, roomWidth, roomDepth);

    const newItem: FurnitureItem = {
      id,
      name: `${nameMap[type]} #${furniture.length + 1}`,
      type,
      position: safePosition,
      rotation: 0,
      color: '#3b82f6', // Rich sky blue is a beautiful modern preset default
    };

    setFurniture((prev) => [...prev, newItem]);
    setSelectedFurnitureId(id);
    setSelectedWall(null); // Clear active wall selection
    triggerToast(`Added ${type} safely in open room space.`);
  };

  // Custom addition of items with user-defined inputs from form!
  const handleAddCustomFurniture = (
    type: FurnitureType,
    name: string,
    width: number,
    depth: number,
    height: number,
    color: string
  ) => {
    const id = `${type}-${Date.now()}`;
    // Find safe spawn coordinates respecting custom width and depth bounding box sizes
    const safePosition = getSafeSpawnPosition(type, furniture, roomWidth, roomDepth, width, depth);

    const newItem: FurnitureItem = {
      id,
      name: `${name} #${furniture.length + 1}`,
      type,
      position: safePosition,
      rotation: 0,
      color,
      customWidth: width,
      customDepth: depth,
      customHeight: height,
    };

    setFurniture((prev) => [...prev, newItem]);
    setSelectedFurnitureId(id);
    setSelectedWall(null);
    triggerToast(`Customized '${name}' spawned in space!`);
  };

  const handleUpdateFurniture = (id: string, updates: Partial<FurnitureItem>) => {
    setFurniture((prev) => {
      // If position or rotation updates are requested, pass them through our collision solver
      if (updates.position !== undefined || updates.rotation !== undefined) {
        const resolved = resolveMovementCollision(id, updates, prev, roomWidth, roomDepth);
        return prev.map((item) => (item.id === id ? { ...item, ...resolved } : item));
      }
      // Otherwise, apply basic styling updates (like color or name) directly
      return prev.map((item) => (item.id === id ? { ...item, ...updates } : item));
    });
  };

  const handleSelectionFurniture = (id: string | null) => {
    setSelectedFurnitureId(id);
    if (id !== null) {
      setSelectedWall(null);
    }
  };

  const handleSelectionWall = (id: WallId | null) => {
    setSelectedWall(id);
    if (id !== null) {
      setSelectedFurnitureId(null);
    }
  };

  const handleDeleteFurniture = (id: string) => {
    setFurniture((prev) => prev.filter((item) => item.id !== id));
    if (selectedFurnitureId === id) {
      setSelectedFurnitureId(null);
    }
    triggerToast('Item removed successfully.');
  };

  const handleClearAllFurniture = () => {
    setFurniture([]);
    setSelectedFurnitureId(null);
    triggerToast('All placed items removed.');
  };

  // 3. CANVAS SNAPSHOT
  const handleDownloadDesign = () => {
    triggerToast('Generating real-time 3D blueprint snapshot...');
    setTimeout(() => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        try {
          const url = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `spacestyler-${roomShape}-design.png`;
          link.href = url;
          link.click();
          triggerToast('Snapshot downloaded successfully!');
        } catch (err) {
          console.error('Capture snapshot failed:', err);
          triggerToast('Draft image download failed. Please retry.');
        }
      } else {
        triggerToast('Active WebGL context not yet ready.');
      }
    }, 200);
  };

  return (
    <div id="spacestyler-root" className="min-h-screen bg-slate-100 flex flex-col h-screen overflow-hidden">
      
      {/* APP HEADER BAR */}
      <TopBar onDownload={handleDownloadDesign} />

      {/* CORE SPLIT SCREEN */}
      <div id="workspace-container" className="flex flex-1 relative overflow-hidden h-[calc(100vh-4rem)]">
        
        {/* SIDEBAR DEVELOPMENT SPACE */}
        <Sidebar
          roomShape={roomShape}
          onChangeShape={handleShapeChange}
          roomWidth={roomWidth}
          roomDepth={roomDepth}
          customWidth={customWidth}
          customDepth={customDepth}
          onCustomDimensionsChange={handleCustomDimensionsChange}
          selectedWall={selectedWall}
          onApplyColor={handleApplyColor}
          wallPatterns={wallPatterns}
          onApplyPattern={handleApplyPattern}
          onAddFurniture={handleAddFurniture}
          onAddCustomFurniture={handleAddCustomFurniture}
          furniture={furniture}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={handleSelectionFurniture}
          onUpdateFurniture={handleUpdateFurniture}
          onDeleteFurniture={handleDeleteFurniture}
          onClearAllFurniture={handleClearAllFurniture}
        />

        {/* 3D RENDERING WORKPLACE */}
        <main id="viewport-canvas-panel" className="flex-1 relative h-full">
          <ThreeRoom
            roomShape={roomShape}
            roomWidth={roomWidth}
            roomDepth={roomDepth}
            wallStyles={wallStyles}
            wallPatterns={wallPatterns}
            selectedWall={selectedWall}
            onSelectWall={handleSelectionWall}
            furniture={furniture}
            selectedFurnitureId={selectedFurnitureId}
            onSelectFurniture={handleSelectionFurniture}
          />

          {/* HUD OVERLAY CARD */}
          <div id="room-canvas-hud" className="absolute bottom-6 left-6 flex flex-col gap-2 pointer-events-none select-none z-10">
            <div id="hud-card-dimensions" className="bg-slate-900/85 backdrop-blur-md px-3.5 py-2 rounded-xl text-white text-[11px] font-semibold tracking-wider border border-slate-700/50 shadow-md flex items-center gap-2">
              <span id="hud-dimension-val">
                ROOM: {roomWidth.toFixed(1)}m × {roomDepth.toFixed(1)}m × 3.0m ({roomShape.toUpperCase()})
              </span>
            </div>
            
            <div id="hud-card-stats" className="bg-slate-900/85 backdrop-blur-md px-3.5 py-2 rounded-xl text-[10px] text-slate-300 font-medium tracking-wide border border-slate-700/50 shadow-md flex gap-4">
              <span>Colours: <strong className="text-white font-mono">{new Set(Object.values(wallStyles)).size}</strong></span>
              <span>Spawns: <strong className="text-white font-mono">{furniture.length} items</strong></span>
            </div>
          </div>
        </main>
      </div>

      {/* ACTION STATUS TOASTS */}
      {showToast && (
        <div id="toast-notification" className="fixed bottom-6 right-6 md:right-1/2 md:translate-x-1/2 bg-slate-900 text-white text-xs font-semibold py-3 px-5 rounded-2xl shadow-xl border border-slate-800 z-50 flex items-center gap-2.5 transition-all duration-300 animate-slide-up">
          <CheckCircle id="toast-check-icon" className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
