import React, { useState } from 'react';
import { 
  Trash2, 
  Plus, 
  Sparkles, 
  Paintbrush, 
  Armchair, 
  Move, 
  RotateCw, 
  Info, 
  Home, 
  Layers, 
  Sliders, 
  Layout, 
  Wand2 
} from 'lucide-react';
import { 
  WallId, 
  WallPrint, 
  WallPatterns, 
  FurnitureType, 
  FurnitureItem, 
  RoomShape, 
  COLOR_CATEGORIES 
} from '../types';

interface SidebarProps {
  roomShape: RoomShape;
  onChangeShape: (shape: RoomShape) => void;
  roomWidth: number;
  roomDepth: number;
  customWidth: number;
  customDepth: number;
  onCustomDimensionsChange: (width: number, depth: number) => void;
  selectedWall: WallId | null;
  onApplyColor: (color: string) => void;
  wallPatterns: WallPatterns;
  onApplyPattern: (pattern: WallPrint) => void;
  onAddFurniture: (type: FurnitureType) => void;
  onAddCustomFurniture: (
    type: FurnitureType,
    name: string,
    width: number,
    depth: number,
    height: number,
    color: string
  ) => void;
  furniture: FurnitureItem[];
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  onUpdateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
  onDeleteFurniture: (id: string) => void;
  onClearAllFurniture: () => void;
}

export default function Sidebar({
  roomShape,
  onChangeShape,
  roomWidth,
  roomDepth,
  customWidth,
  customDepth,
  onCustomDimensionsChange,
  selectedWall,
  onApplyColor,
  wallPatterns,
  onApplyPattern,
  onAddFurniture,
  onAddCustomFurniture,
  furniture,
  selectedFurnitureId,
  onSelectFurniture,
  onUpdateFurniture,
  onDeleteFurniture,
  onClearAllFurniture,
}: SidebarProps) {
  const selectedFurniture = furniture.find((item) => item.id === selectedFurnitureId);

  // States for the Custom Item Maker form
  const [customType, setCustomType] = useState<FurnitureType>('custom');
  const [customName, setCustomName] = useState<string>('');
  const [customW, setCustomW] = useState<number>(1.2);
  const [customD, setCustomD] = useState<number>(1.2);
  const [customH, setCustomH] = useState<number>(0.8);
  const [customColor, setCustomColor] = useState<string>('#3b82f6');

  // Friendly name for walls
  const getWallLabel = (id: WallId) => {
    switch (id) {
      case 'north': return 'North Wall (Back)';
      case 'south': return 'South Wall (Front)';
      case 'east': return 'East Wall (Right)';
      case 'west': return 'West Wall (Left)';
      case 'floor': return 'Floor';
      case 'ceiling': return 'Ceiling';
      default: return id;
    }
  };

  const furnitureTemplates = [
    { type: 'sofa' as FurnitureType, label: 'Sofa Comfort' },
    { type: 'chair' as FurnitureType, label: 'Accent Chair' },
    { type: 'table' as FurnitureType, label: 'Wood Table' },
    { type: 'bed' as FurnitureType, label: 'Queen Bed' },
    { type: 'desk' as FurnitureType, label: 'Office Desk' },
    { type: 'bookshelf' as FurnitureType, label: 'Bookshelf' },
    { type: 'plant' as FurnitureType, label: 'Houseplant' },
    { type: 'lamp' as FurnitureType, label: 'Floor Lamp' },
    { type: 'custom' as FurnitureType, label: 'Custom Box' },
  ];

  const WALLPAPER_PATTERNS: { id: WallPrint; label: string }[] = [
    { id: 'none', label: 'Solid Paint' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'dots', label: 'Polka Dots' },
    { id: 'brick', label: 'Brick joint' },
    { id: 'chevron', label: 'Chevron' },
    { id: 'wood', label: 'Wood plank' },
    { id: 'grid', label: 'Symmetrical Grid' },
  ];

  // Dynamic boundaries based on the active room size
  const limitX = parseFloat((roomWidth / 2 - 0.25).toFixed(1));
  const limitZ = parseFloat((roomDepth / 2 - 0.25).toFixed(1));

  const handleBuildCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = customName.trim() || `Custom ${customType.charAt(0).toUpperCase() + customType.slice(1)}`;
    onAddCustomFurniture(customType, finalName, customW, customD, customH, customColor);
    // Reset form states nicely
    setCustomName('');
  };

  return (
    <aside 
      id="left-sidebar"
      className="w-80 border-r border-slate-200 bg-slate-50 overflow-y-auto flex flex-col h-[calc(100vh-4rem)] text-slate-800"
    >
      {/* SECTION 1: HOUSE / ROOM SHAPE SELECTION */}
      <div id="section-house-shape" className="p-4 border-b border-slate-200 bg-white">
        <div id="shape-section-header" className="flex items-center gap-2 mb-3">
          <Home id="shape-section-icon" className="w-4 h-4 text-sky-500" />
          <h2 id="shape-section-title" className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
            House Shape Setup
          </h2>
        </div>
        
        <div id="shape-selection-buttons" className="grid grid-cols-2 gap-2">
          <button
            id="btn-shape-square"
            onClick={() => onChangeShape('square')}
            className={`flex flex-col p-2 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              roomShape === 'square'
                ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500/30'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="text-xs font-bold text-slate-700">Square</span>
            <span className="text-[10px] text-slate-400 font-medium">5.0m × 5.0m</span>
          </button>

          <button
            id="btn-shape-rectangle"
            onClick={() => onChangeShape('rectangle')}
            className={`flex flex-col p-2 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              roomShape === 'rectangle'
                ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500/30'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="text-xs font-bold text-slate-700">Rectangle</span>
            <span className="text-[10px] text-slate-400 font-medium">7.0m × 4.0m</span>
          </button>

          <button
            id="btn-shape-lshape"
            onClick={() => onChangeShape('lshape')}
            className={`flex flex-col p-2 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              roomShape === 'lshape'
                ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500/30'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="text-xs font-bold text-slate-700">L-Shape Studio</span>
            <span className="text-[10px] text-slate-400 font-medium">6.0m × 6.0m</span>
          </button>

          <button
            id="btn-shape-custom"
            onClick={() => onChangeShape('custom')}
            className={`flex flex-col p-2 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              roomShape === 'custom'
                ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500/30'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="text-xs font-bold text-slate-700">Custom Designer</span>
            <span className="text-[10px] text-sky-500 font-semibold flex items-center gap-0.5">Sliders <Sliders className="w-2.5 h-2.5" /></span>
          </button>
        </div>

        {/* Custom Room Shape Designer sliders */}
        {roomShape === 'custom' && (
          <div id="custom-room-designer-sliders" className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 animate-fade-in">
            <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wide block">Custom Sizer</span>
            
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>Room Width (X)</span>
                <span className="font-mono text-slate-700 font-bold">{roomWidth.toFixed(1)}m</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                step="0.5"
                value={roomWidth}
                onChange={(e) => onCustomDimensionsChange(parseFloat(e.target.value), roomDepth)}
                className="w-full accent-sky-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>Room Depth (Z)</span>
                <span className="font-mono text-slate-700 font-bold">{roomDepth.toFixed(1)}m</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                step="0.5"
                value={roomDepth}
                onChange={(e) => onCustomDimensionsChange(roomWidth, parseFloat(e.target.value))}
                className="w-full accent-sky-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: WALL STYLING & PATTERNS */}
      <div id="section-wall-styling" className="p-4 border-b border-slate-200 bg-white">
        <div id="wall-section-header" className="flex items-center gap-2 mb-3">
          <Paintbrush id="wall-section-icon" className="w-4 h-4 text-sky-500" />
          <h2 id="wall-section-title" className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
            Room Colors & Wall Prints
          </h2>
        </div>

        {selectedWall ? (
          <div id="wall-selected-indicator" className="bg-sky-50 p-2.5 rounded-lg mb-3 text-[11px] font-semibold text-sky-700 border border-sky-100 flex items-center justify-between">
            <span>Styling: {getWallLabel(selectedWall)}</span>
            <button 
              id="btn-clear-wall-selection"
              onClick={() => onSelectFurniture(null)}
              className="text-sky-500 hover:text-sky-800 underline font-bold cursor-pointer"
            >
              Finish
            </button>
          </div>
        ) : (
          <div id="wall-unselected-prompt" className="bg-slate-50 p-2.5 rounded-lg mb-3 text-[11px] text-slate-500 border border-slate-100 flex gap-2 items-start">
            <Info id="wall-info-icon" className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
            <p id="wall-info-text">Click any wall, floor, or ceiling in the 3D room to customize its paint & print!</p>
          </div>
        )}

        {/* Categorized Color Palettes */}
        <div id="color-palette-container" className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
              1. Choose Categorized Paint:
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {COLOR_CATEGORIES.map((category) => (
                <div key={category.id} className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">
                    {category.name}
                  </span>
                  <div className="grid grid-cols-6 gap-1">
                    {category.colors.map((color) => {
                      const disabled = !selectedWall;
                      return (
                        <button
                          id={`btn-color-${color.name.toLowerCase().replace(/\s/g, '-')}`}
                          key={color.name}
                          disabled={disabled}
                          onClick={() => onApplyColor(color.hex)}
                          className={`group relative w-7 h-7 rounded-full border border-slate-200 shadow-sm flex items-center justify-center shrink-0 transition-all duration-150 ${
                            disabled ? 'opacity-40 cursor-not-allowed' : 'hover:scale-110 hover:shadow-md cursor-pointer'
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={`${color.name} (${color.hex})`}
                        >
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                            {color.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Wall Prints / Patterns picker */}
          <div className="border-t border-slate-100 pt-2.5">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-sky-500" />
              2. Wall Wallpaper / Prints:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {WALLPAPER_PATTERNS.map((pat) => {
                const disabled = !selectedWall;
                const isActive = selectedWall ? wallPatterns[selectedWall] === pat.id : false;
                return (
                  <button
                    key={pat.id}
                    disabled={disabled}
                    onClick={() => onApplyPattern(pat.id)}
                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold text-left transition-all duration-150 truncate cursor-pointer ${
                      disabled
                        ? 'opacity-40 cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        : isActive
                        ? 'bg-sky-50 border-sky-500 text-sky-700 font-bold'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    {pat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: FURNITURE SPAWNING & CUSTOM ITEM MAKER */}
      <div id="section-furniture-library" className="p-4 border-b border-slate-200 bg-white">
        <div id="furniture-section-header" className="flex items-center gap-2 mb-3">
          <Armchair id="furniture-section-icon" className="w-4 h-4 text-sky-500" />
          <h2 id="furniture-section-title" className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
            Furniture Library ({furnitureTemplates.length} Options)
          </h2>
        </div>

        {/* Tab-styled quick addition library */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Quick Presets Add</span>
          <div id="furniture-spawn-grid" className="grid grid-cols-3 gap-1">
            {furnitureTemplates.map((item) => (
              <button
                id={`btn-add-${item.type}`}
                key={item.type}
                onClick={() => onAddFurniture(item.type)}
                className="flex flex-col items-center gap-1 justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg p-1.5 text-[9px] font-bold text-slate-700 transition-all duration-150 cursor-pointer text-center"
              >
                <Plus id={`plus-add-${item.type}`} className="w-3 h-3 text-sky-500" />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Item Maker Form */}
        <div className="border-t border-slate-100 mt-3 pt-3">
          <div className="flex items-center gap-1 mb-2">
            <Wand2 className="w-3.5 h-3.5 text-sky-500 animate-pulse" />
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Custom Item Creator</span>
          </div>

          <form onSubmit={handleBuildCustomItem} className="space-y-2 bg-slate-50/75 p-2.5 rounded-xl border border-slate-200">
            {/* Choose Base Template Shape */}
            <div className="grid grid-cols-2 gap-1.5">
              <div className="col-span-2">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Base Model Shape</label>
                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value as FurnitureType)}
                  className="w-full bg-white border border-slate-200 rounded p-1 text-[11px] font-medium outline-none"
                >
                  {furnitureTemplates.map((item) => (
                    <option key={item.type} value={item.type}>{item.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom Item Name input */}
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Name Input</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Cozy Velvet Couch, Oak Table..."
                className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 text-[11px] outline-none"
                maxLength={25}
              />
            </div>

            {/* Custom Item Dimension sliders */}
            <div className="space-y-1.5 border-t border-slate-100 pt-1.5">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Set custom dimensions (m)</span>
              
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                <div>
                  <label className="text-[9px] font-medium text-slate-400 block">Width: {customW.toFixed(1)}m</label>
                  <input
                    type="range"
                    min="0.3"
                    max="3.5"
                    step="0.1"
                    value={customW}
                    onChange={(e) => setCustomW(parseFloat(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-slate-200 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-medium text-slate-400 block">Depth: {customD.toFixed(1)}m</label>
                  <input
                    type="range"
                    min="0.3"
                    max="3.5"
                    step="0.1"
                    value={customD}
                    onChange={(e) => setCustomD(parseFloat(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-slate-200 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-medium text-slate-400 block">Height: {customH.toFixed(1)}m</label>
                  <input
                    type="range"
                    min="0.1"
                    max="2.5"
                    step="0.1"
                    value={customH}
                    onChange={(e) => setCustomH(parseFloat(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-slate-200 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Custom Item Color picker */}
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Color Select</label>
              <div className="flex gap-1 overflow-x-auto py-0.5">
                {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#7c3aed', '#ec4899', '#475569', '#78350f', '#06b6d4', '#14b8a6', '#84cc16'].map((hex) => (
                  <button
                    type="button"
                    key={hex}
                    onClick={() => setCustomColor(hex)}
                    className={`w-4 h-4 rounded-full border shrink-0 transition-transform ${
                      customColor === hex ? 'ring-1 ring-sky-500 scale-125 border-white' : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Spawn Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white text-[10px] font-bold py-1.5 px-3 rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-3 h-3" />
              Build & Spawn Item
            </button>
          </form>
        </div>
      </div>

      {/* SECTION 4: PLACED FURNITURE LIST */}
      <div id="section-placed-furniture-list" className="p-4 border-b border-slate-200 bg-white">
        <div id="placed-section-header" className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Layers id="placed-section-icon" className="w-4 h-4 text-sky-500" />
            <h2 id="placed-section-title" className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
              Placed Items ({furniture.length})
            </h2>
          </div>
          {furniture.length > 0 && (
            <button
              id="btn-clear-all"
              onClick={onClearAllFurniture}
              className="text-[9px] text-red-500 hover:text-red-700 font-bold tracking-wider hover:underline uppercase transition-all duration-150 cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        {furniture.length === 0 ? (
          <div id="placed-list-empty" className="text-center py-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-[10px] text-slate-400 font-medium">
            No furniture added yet. Try Presets or Custom Maker!
          </div>
        ) : (
          <div id="placed-list-scrollable" className="max-h-28 overflow-y-auto space-y-1 pr-1">
            {furniture.map((item) => {
              const isSelected = item.id === selectedFurnitureId;
              return (
                <div
                  id={`placed-item-${item.id}`}
                  key={item.id}
                  onClick={() => onSelectFurniture(item.id)}
                  className={`flex items-center justify-between p-1.5 rounded-lg border text-[11px] cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 font-semibold'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span 
                      id={`placed-dot-${item.id}`}
                      className="w-2.5 h-2.5 rounded-full border border-slate-350 shrink-0" 
                      style={{ backgroundColor: item.color }} 
                    />
                    <span id={`placed-name-${item.id}`} className="truncate text-slate-700">
                      {item.name}
                      {item.customWidth !== undefined && <span className="text-[9px] text-slate-400 font-normal"> (Custom)</span>}
                    </span>
                  </div>
                  <button
                    id={`btn-remove-${item.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteFurniture(item.id);
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-white transition-all duration-150 cursor-pointer shrink-0"
                    title="Remove item"
                  >
                    <Trash2 id={`icon-remove-${item.id}`} className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 5: FURNITURE CONTROLLER / SELECTION */}
      <div id="section-active-furniture-controls" className="p-4 flex-1 bg-white">
        <div id="controls-section-header" className="flex items-center gap-2 mb-3">
          <Move id="controls-section-icon" className="w-4 h-4 text-sky-500" />
          <h2 id="controls-section-title" className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Object Tweaks
          </h2>
        </div>

        {selectedFurniture ? (
          <div id="active-furniture-box" className="space-y-3.5 animate-fade-in">
            <div id="active-furniture-info" className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <div>
                <h3 id="active-furniture-name" className="text-xs font-bold text-slate-700 capitalize">
                  {selectedFurniture.name}
                </h3>
                <span id="active-furniture-type-tag" className="inline-block px-1.5 py-0.5 mt-0.5 bg-slate-200 text-slate-600 rounded text-[9px] font-bold uppercase tracking-wider">
                  {selectedFurniture.type}
                </span>
                {selectedFurniture.customWidth !== undefined && (
                  <span className="block text-[8px] text-sky-600 font-bold mt-0.5">
                    {selectedFurniture.customWidth.toFixed(1)}m × {selectedFurniture.customDepth?.toFixed(1)}m × {selectedFurniture.customHeight?.toFixed(1)}m
                  </span>
                )}
              </div>
              <button
                id="btn-delete-active-furniture-trash"
                onClick={() => onDeleteFurniture(selectedFurniture.id)}
                className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-all duration-150 cursor-pointer"
                title="Delete item"
              >
                <Trash2 id="delete-active-furniture-icon-trash" className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Position Sliders with customized limits for shape dimensions! */}
            <div id="pos-x-slider-container" className="space-y-0.5">
              <div id="pos-x-label-row" className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>Position X (Left / Right)</span>
                <span className="font-mono text-[11px] text-slate-400">{selectedFurniture.position[0].toFixed(1)}m</span>
              </div>
              <input
                id="range-pos-x"
                type="range"
                min={-limitX}
                max={limitX}
                step="0.1"
                value={selectedFurniture.position[0]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onUpdateFurniture(selectedFurniture.id, {
                    position: [val, selectedFurniture.position[1], selectedFurniture.position[2]],
                  });
                }}
                className="w-full accent-sky-500 h-1 bg-slate-100 rounded cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                <span>-{(limitX).toFixed(1)}m</span>
                <span>{(limitX).toFixed(1)}m</span>
              </div>
            </div>

            <div id="pos-z-slider-container" className="space-y-0.5">
              <div id="pos-z-label-row" className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>Position Z (Forward / Back)</span>
                <span className="font-mono text-[11px] text-slate-400">{selectedFurniture.position[2].toFixed(1)}m</span>
              </div>
              <input
                id="range-pos-z"
                type="range"
                min={-limitZ}
                max={limitZ}
                step="0.1"
                value={selectedFurniture.position[2]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onUpdateFurniture(selectedFurniture.id, {
                    position: [selectedFurniture.position[0], selectedFurniture.position[1], val],
                  });
                }}
                className="w-full accent-sky-500 h-1 bg-slate-100 rounded cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                <span>-{(limitZ).toFixed(1)}m</span>
                <span>{(limitZ).toFixed(1)}m</span>
              </div>
            </div>

            {/* Rotation Y Slider */}
            <div id="rot-y-slider-container" className="space-y-0.5">
              <div id="rot-y-label-row" className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>Rotation (Y Axis)</span>
                <span className="font-mono text-[11px] text-slate-400">
                  {Math.round((selectedFurniture.rotation * 180) / Math.PI)}°
                </span>
              </div>
              <input
                id="range-rot-y"
                type="range"
                min="0"
                max="360"
                step="5"
                value={Math.round((selectedFurniture.rotation * 180) / Math.PI)}
                onChange={(e) => {
                  const deg = parseInt(e.target.value);
                  const rad = (deg * Math.PI) / 180;
                  onUpdateFurniture(selectedFurniture.id, { rotation: rad });
                }}
                className="w-full accent-sky-500 h-1 bg-slate-100 rounded cursor-pointer"
              />
            </div>

            {/* Furniture Custom Color Swatches */}
            <div id="furniture-color-picker-container" className="space-y-1">
              <label id="furniture-color-label" className="block text-[11px] font-medium text-slate-500">
                Color Accent:
              </label>
              <div id="furniture-color-swatches" className="flex flex-wrap gap-1">
                {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#7c3aed', '#ec4899', '#64748b', '#1e293b', '#78350f', '#14b8a6', '#06b6d4'].map((hex) => {
                  const isColorSelected = selectedFurniture.color === hex;
                  return (
                    <button
                      id={`btn-furniture-color-${hex.replace('#', '')}`}
                      key={hex}
                      onClick={() => onUpdateFurniture(selectedFurniture.id, { color: hex })}
                      className={`w-5.5 h-5.5 rounded-full border transition-all duration-100 cursor-pointer ${
                        isColorSelected ? 'ring-2 ring-sky-500 border-white scale-110 shadow-sm' : 'border-slate-200'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  );
                })}
              </div>
            </div>

            {/* Explicit delete option for the active item */}
            <button
              id="btn-remove-selected-prominent"
              onClick={() => onDeleteFurniture(selectedFurniture.id)}
              className="w-full py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 text-red-600 rounded-lg text-[11px] font-bold transition-all duration-150 flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
            >
              <Trash2 id="icon-remove-selected-prominent" className="w-3 h-3" />
              Remove Selected Item
            </button>
          </div>
        ) : (
          <div id="no-furniture-selected-view" className="text-center py-4 px-2 border border-dashed border-slate-200 rounded-xl bg-slate-50 space-y-1">
            <Armchair id="no-furniture-icon" className="w-5 h-5 text-slate-350 mx-auto" />
            <p id="no-furniture-title" className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">No Item Selected</p>
            <p id="no-furniture-desc" className="text-[9px] text-slate-400 leading-relaxed font-medium">
              Click any placed item in the list or viewport to modify its dimensions, rotation, coordinates, and paint!
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
