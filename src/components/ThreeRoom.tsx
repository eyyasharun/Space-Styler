import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { WallId, WallStyles, WallPatterns, FurnitureItem, RoomShape } from '../types';
import { createPatternTexture } from '../utils/textures';
import { FURNITURE_SIZES } from '../utils/collision';

interface ThreeRoomProps {
  roomShape: RoomShape;
  roomWidth: number;
  roomDepth: number;
  wallStyles: WallStyles;
  wallPatterns: WallPatterns;
  selectedWall: WallId | null;
  onSelectWall: (id: WallId | null) => void;
  furniture: FurnitureItem[];
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
}

// 1. STYLIZED LOW-POLY FURNITURE COMPONENTS
interface FurnitureModelProps {
  item: FurnitureItem;
  isSelected: boolean;
}

function SofaModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Base cushion seat */}
      <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
        <boxGeometry args={[2.0, 0.3, 0.8]} />
        <meshStandardMaterial color={item.color} roughness={0.8} />
      </mesh>

      {/* Main seat cushions divide lines */}
      <mesh position={[0, 0.41, 0]}>
        <boxGeometry args={[0.02, 0.02, 0.78]} />
        <meshStandardMaterial color="#1e293b" opacity={0.2} transparent />
      </mesh>

      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, 0.7, -0.35]}>
        <boxGeometry args={[2.0, 0.6, 0.2]} />
        <meshStandardMaterial color={item.color} roughness={0.8} />
      </mesh>

      {/* Left armrest */}
      <mesh castShadow receiveShadow position={[-1.0, 0.45, 0]}>
        <boxGeometry args={[0.2, 0.5, 0.9]} />
        <meshStandardMaterial color={item.color} roughness={0.85} />
      </mesh>

      {/* Right armrest */}
      <mesh castShadow receiveShadow position={[1.0, 0.45, 0]}>
        <boxGeometry args={[0.2, 0.5, 0.9]} />
        <meshStandardMaterial color={item.color} roughness={0.85} />
      </mesh>
    </group>
  );
}

function ChairModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Seat cushion */}
      <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
        <boxGeometry args={[0.7, 0.12, 0.7]} />
        <meshStandardMaterial color={item.color} roughness={0.8} />
      </mesh>

      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, 0.8, -0.3]}>
        <boxGeometry args={[0.7, 0.6, 0.1]} />
        <meshStandardMaterial color={item.color} roughness={0.8} />
      </mesh>

      {/* Front-Left Leg */}
      <mesh castShadow position={[-0.28, 0.2, 0.28]}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#57534e" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Front-Right Leg */}
      <mesh castShadow position={[0.28, 0.2, 0.28]}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#57534e" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Rear-Left Leg */}
      <mesh castShadow position={[-0.28, 0.2, -0.28]}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#57534e" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Rear-Right Leg */}
      <mesh castShadow position={[0.28, 0.2, -0.28]}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#57534e" metalness={0.2} roughness={0.4} />
      </mesh>
    </group>
  );
}

function TableModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Table Top */}
      <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[1.5, 0.06, 0.9]} />
        <meshStandardMaterial color={item.color} roughness={0.5} />
      </mesh>

      {/* Legs (Stylized corner columns) */}
      <mesh castShadow position={[-0.68, 0.36, 0.38]}>
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
      
      <mesh castShadow position={[0.68, 0.36, 0.38]}>
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>

      <mesh castShadow position={[-0.68, 0.36, -0.38]}>
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>

      <mesh castShadow position={[0.68, 0.36, -0.38]}>
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
    </group>
  );
}

function BedModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Bed Base Frame */}
      <mesh castShadow position={[0, 0.15, 0]}>
        <boxGeometry args={[1.6, 0.3, 2.0]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* Bed Mattress */}
      <mesh castShadow receiveShadow position={[0, 0.38, 0.1]}>
        <boxGeometry args={[1.54, 0.25, 1.76]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Headboard */}
      <mesh castShadow position={[0, 0.65, -0.95]}>
        <boxGeometry args={[1.62, 0.9, 0.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* Pillow 1 */}
      <mesh castShadow position={[-0.35, 0.53, -0.72]}>
        <boxGeometry args={[0.5, 0.08, 0.35]} />
        <meshStandardMaterial color={item.color} roughness={0.95} />
      </mesh>

      {/* Pillow 2 */}
      <mesh castShadow position={[0.35, 0.53, -0.72]}>
        <boxGeometry args={[0.5, 0.08, 0.35]} />
        <meshStandardMaterial color={item.color} roughness={0.95} />
      </mesh>

      {/* Blanket fold decoration */}
      <mesh castShadow receiveShadow position={[0, 0.42, 0.4]}>
        <boxGeometry args={[1.55, 0.18, 1.1]} />
        <meshStandardMaterial color={item.color} roughness={0.9} />
      </mesh>
    </group>
  );
}

function DeskModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Desk Top Wood Board */}
      <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[1.4, 0.05, 0.7]} />
        <meshStandardMaterial color={item.color} roughness={0.4} />
      </mesh>
      {/* Left Storage Cabinet Drawer */}
      <mesh castShadow receiveShadow position={[-0.45, 0.34, 0]}>
        <boxGeometry args={[0.26, 0.68, 0.56]} />
        <meshStandardMaterial color="#57534e" roughness={0.6} />
      </mesh>
      {/* Right Storage Cabinet Drawer */}
      <mesh castShadow receiveShadow position={[0.45, 0.34, 0]}>
        <boxGeometry args={[0.26, 0.68, 0.56]} />
        <meshStandardMaterial color="#57534e" roughness={0.6} />
      </mesh>
      {/* Monitor frame display */}
      <mesh castShadow position={[0, 0.94, -0.15]}>
        <boxGeometry args={[0.38, 0.24, 0.02]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Monitor stand pole */}
      <mesh castShadow position={[0, 0.8, -0.15]}>
        <boxGeometry args={[0.04, 0.12, 0.04]} />
        <meshStandardMaterial color="#475569" metalness={0.8} />
      </mesh>
      {/* Keyboard mockup */}
      <mesh castShadow position={[0, 0.75, 0.08]}>
        <boxGeometry args={[0.3, 0.01, 0.12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
    </group>
  );
}

function BookshelfModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Main Back Panel */}
      <mesh castShadow receiveShadow position={[0, 0.8, -0.18]}>
        <boxGeometry args={[1.0, 1.6, 0.04]} />
        <meshStandardMaterial color={item.color} roughness={0.7} />
      </mesh>
      {/* Left vertical border */}
      <mesh castShadow position={[-0.48, 0.8, 0]}>
        <boxGeometry args={[0.04, 1.6, 0.4]} />
        <meshStandardMaterial color={item.color} roughness={0.7} />
      </mesh>
      {/* Right vertical border */}
      <mesh castShadow position={[0.48, 0.8, 0]}>
        <boxGeometry args={[0.04, 1.6, 0.4]} />
        <meshStandardMaterial color={item.color} roughness={0.7} />
      </mesh>
      {/* Dividers */}
      {[0.1, 0.5, 0.9, 1.3, 1.58].map((y) => (
        <mesh castShadow receiveShadow key={y} position={[0, y, 0]}>
          <boxGeometry args={[0.92, 0.04, 0.36]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
      ))}
      {/* Little low poly colored book items stacked in grid */}
      <mesh position={[-0.22, 0.3, 0.05]}>
        <boxGeometry args={[0.1, 0.3, 0.22]} />
        <meshStandardMaterial color="#ef4444" roughness={0.8} />
      </mesh>
      <mesh position={[-0.1, 0.3, 0.05]}>
        <boxGeometry args={[0.08, 0.3, 0.22]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.8} />
      </mesh>
      <mesh position={[0.2, 0.7, 0.05]} rotation={[0, 0, -0.15]}>
        <boxGeometry args={[0.09, 0.3, 0.22]} />
        <meshStandardMaterial color="#10b981" roughness={0.8} />
      </mesh>
      <mesh position={[-0.18, 1.1, 0.05]}>
        <boxGeometry args={[0.11, 0.3, 0.22]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.8} />
      </mesh>
      <mesh position={[0.15, 1.1, 0.05]}>
        <boxGeometry args={[0.1, 0.3, 0.22]} />
        <meshStandardMaterial color="#ec4899" roughness={0.8} />
      </mesh>
    </group>
  );
}

function PlantModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Red Terracotta Clay Pot */}
      <mesh castShadow position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.22, 0.15, 0.3, 10]} />
        <meshStandardMaterial color="#ea580c" roughness={0.95} />
      </mesh>
      {/* Soil base */}
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.2, 0.19, 0.02, 10]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Trunk stalk */}
      <mesh castShadow position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.32, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Beautiful green leafy blobs */}
      <mesh castShadow position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.25, 6, 6]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[-0.12, 0.6, 0.12]}>
        <sphereGeometry args={[0.18, 5, 5]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[0.12, 0.82, -0.08]}>
        <sphereGeometry args={[0.16, 5, 5]} />
        <meshStandardMaterial color="#14532d" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function LampModel({ item, isSelected }: FurnitureModelProps) {
  return (
    <group>
      {/* Heavy slate lamp floor support base */}
      <mesh castShadow position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Long thin metallic stem */}
      <mesh castShadow position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.6, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Horizontal boom arm top */}
      <mesh castShadow position={[0.12, 1.61, 0]}>
        <boxGeometry args={[0.26, 0.03, 0.03]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      {/* Outer painted lampshade */}
      <mesh castShadow position={[0.22, 1.5, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.22, 12]} />
        <meshStandardMaterial color={item.color} roughness={0.55} />
      </mesh>
      {/* Inside light bulb representation */}
      <mesh position={[0.22, 1.39, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}

function CustomModel({ item, isSelected }: FurnitureModelProps) {
  const w = item.customWidth !== undefined ? item.customWidth : 1.0;
  const d = item.customDepth !== undefined ? item.customDepth : 1.0;
  const h = item.customHeight !== undefined ? item.customHeight : 0.8;
  return (
    <group>
      {/* Main customizable modular box */}
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={item.color} roughness={0.65} metalness={0.1} />
      </mesh>
      {/* Architectural wireframe wire structure accent */}
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w + 0.008, h + 0.008, d + 0.008]} />
        <meshStandardMaterial color="#1e293b" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

function FurnitureWrapper({ item, isSelected, onClick }: { item: FurnitureItem; isSelected: boolean; onClick: () => void }) {
  const renderModel = () => {
    switch (item.type) {
      case 'sofa':
        return <SofaModel item={item} isSelected={isSelected} />;
      case 'chair':
        return <ChairModel item={item} isSelected={isSelected} />;
      case 'table':
        return <TableModel item={item} isSelected={isSelected} />;
      case 'bed':
        return <BedModel item={item} isSelected={isSelected} />;
      case 'desk':
        return <DeskModel item={item} isSelected={isSelected} />;
      case 'bookshelf':
        return <BookshelfModel item={item} isSelected={isSelected} />;
      case 'plant':
        return <PlantModel item={item} isSelected={isSelected} />;
      case 'lamp':
        return <LampModel item={item} isSelected={isSelected} />;
      case 'custom':
        return <CustomModel item={item} isSelected={isSelected} />;
      default:
        return null;
    }
  };

  // Determine dynamic visual selection halo radius centered to the item size!
  const defaultSize = FURNITURE_SIZES[item.type] || { w: 1.0, d: 1.0 };
  const w = item.customWidth !== undefined ? item.customWidth : defaultSize.w;
  const d = item.customDepth !== undefined ? item.customDepth : defaultSize.d;
  const ringRadius = Math.max(w, d) * 0.65;

  return (
    <group 
      position={item.position} 
      rotation={[0, item.rotation, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {renderModel()}

      {/* Dynamic floor pointer ring when selected */}
      {isSelected && (
        <group position={[0, 0.005, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ringRadius, ringRadius + 0.15, 32]} />
            <meshBasicMaterial color="#3b82f6" side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0, ringRadius, 32]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.12} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function ThreeRoom({
  roomShape,
  roomWidth,
  roomDepth,
  wallStyles,
  wallPatterns,
  selectedWall,
  onSelectWall,
  furniture,
  selectedFurnitureId,
  onSelectFurniture,
}: ThreeRoomProps) {
  
  const handlePointerMissed = () => {
    onSelectFurniture(null);
    onSelectWall(null);
  };

  const roomHeight = 3.0;
  const gridMaxDim = Math.max(roomWidth, roomDepth);

  // Generate and memoize custom canvas pattern textures dynamically
  const floorTexture = React.useMemo(() => createPatternTexture(wallPatterns.floor, wallStyles.floor), [wallPatterns.floor, wallStyles.floor]);
  const ceilingTexture = React.useMemo(() => createPatternTexture(wallPatterns.ceiling, wallStyles.ceiling), [wallPatterns.ceiling, wallStyles.ceiling]);
  const northTexture = React.useMemo(() => createPatternTexture(wallPatterns.north, wallStyles.north), [wallPatterns.north, wallStyles.north]);
  const southTexture = React.useMemo(() => createPatternTexture(wallPatterns.south, wallStyles.south), [wallPatterns.south, wallStyles.south]);
  const eastTexture = React.useMemo(() => createPatternTexture(wallPatterns.east, wallStyles.east), [wallPatterns.east, wallStyles.east]);
  const westTexture = React.useMemo(() => createPatternTexture(wallPatterns.west, wallStyles.west), [wallPatterns.west, wallStyles.west]);

  return (
    <div id="threejs-canvas-wrapper" className="w-full h-full relative bg-slate-900 overflow-hidden">
      
      {/* 3D Scene Controls overlay */}
      <div id="canvas-overlay" className="absolute top-4 right-4 bg-slate-900/90 text-white text-[10px] py-1.5 px-3 rounded-lg backdrop-blur-md border border-slate-700/50 z-10 pointer-events-none select-none font-medium flex gap-3 text-slate-300">
        <span>● Drag to Rotate</span>
        <span>● Scroll to Zoom</span>
        <span>● Right-Click Drag to Pan</span>
      </div>

      <Canvas
        shadows
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ position: [roomWidth, roomHeight * 1.5, roomDepth * 1.3], fov: 50 }}
        onPointerMissed={handlePointerMissed}
      >
        <color attach="background" args={['#0f172a']} />

        {/* Lighting Setup */}
        <ambientLight intensity={0.65} />
        
        <directionalLight
          castShadow
          position={[roomWidth + 1, roomHeight + 5, roomDepth / 2]}
          intensity={1.3}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-camera-near={0.5}
          shadow-camera-far={22}
          shadow-bias={-0.0005}
        />
        
        <directionalLight position={[-4, 2.5, -4]} intensity={0.3} />

        {/* Dynamic Architectural Room Planes */}
        <group>
          
          {/* FLOOR */}
          <mesh
            receiveShadow
            position={[0, 0, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('floor');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomWidth, roomDepth]} />
            <meshStandardMaterial 
              map={floorTexture}
              roughness={0.4} 
              metalness={0.05}
              side={THREE.FrontSide}
            />
          </mesh>
          
          {/* Floor Selection Helper */}
          {selectedWall === 'floor' && (
            <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[roomWidth - 0.04, roomDepth - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.08} />
            </mesh>
          )}

          {/* CEILING */}
          <mesh
            position={[0, roomHeight, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('ceiling');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomWidth, roomDepth]} />
            <meshStandardMaterial 
              map={ceilingTexture}
              roughness={0.9} 
              side={THREE.FrontSide}
            />
          </mesh>

          {/* Ceiling Selection Helper */}
          {selectedWall === 'ceiling' && (
            <mesh position={[0, roomHeight - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[roomWidth - 0.04, roomDepth - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.08} />
            </mesh>
          )}

          {/* NORTH WALL (Back) */}
          <mesh
            receiveShadow
            position={[0, roomHeight / 2, -roomDepth / 2]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('north');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomWidth, roomHeight]} />
            <meshStandardMaterial 
              map={northTexture}
              roughness={0.8} 
              side={THREE.FrontSide}
            />
          </mesh>
          
          {/* North wall Selection Helper */}
          {selectedWall === 'north' && (
            <mesh position={[0, roomHeight / 2, -roomDepth / 2 + 0.01]} rotation={[0, 0, 0]}>
              <planeGeometry args={[roomWidth - 0.04, roomHeight - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.12} />
            </mesh>
          )}

          {/* SOUTH WALL (Front) */}
          <mesh
            receiveShadow
            position={[0, roomHeight / 2, roomDepth / 2]}
            rotation={[0, Math.PI, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('south');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomWidth, roomHeight]} />
            <meshStandardMaterial 
              map={southTexture}
              roughness={0.8} 
              side={THREE.FrontSide}
            />
          </mesh>

          {/* South wall Selection Helper */}
          {selectedWall === 'south' && (
            <mesh position={[0, roomHeight / 2, roomDepth / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[roomWidth - 0.04, roomHeight - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.12} />
            </mesh>
          )}

          {/* WEST WALL (Left) */}
          <mesh
            receiveShadow
            position={[-roomWidth / 2, roomHeight / 2, 0]}
            rotation={[0, Math.PI / 2, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('west');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomDepth, roomHeight]} />
            <meshStandardMaterial 
              map={westTexture}
              roughness={0.8} 
              side={THREE.FrontSide}
            />
          </mesh>

          {/* West wall Selection Helper */}
          {selectedWall === 'west' && (
            <mesh position={[-roomWidth / 2 + 0.01, roomHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[roomDepth - 0.04, roomHeight - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.12} />
            </mesh>
          )}

          {/* EAST WALL (Right) */}
          <mesh
            receiveShadow
            position={[roomWidth / 2, roomHeight / 2, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectWall('east');
              onSelectFurniture(null);
            }}
          >
            <planeGeometry args={[roomDepth, roomHeight]} />
            <meshStandardMaterial 
              map={eastTexture}
              roughness={0.8} 
              side={THREE.FrontSide}
            />
          </mesh>

          {/* East wall Selection Helper */}
          {selectedWall === 'east' && (
            <mesh position={[roomWidth / 2 - 0.01, roomHeight / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[roomDepth - 0.04, roomHeight - 0.04]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.12} />
            </mesh>
          )}
        </group>

        {/* Dynamic Architectural floor grid helpers */}
        <gridHelper args={[gridMaxDim, gridMaxDim * 2, '#334155', '#1e293b']} position={[0, 0.001, 0]} />

        {/* Render Spawns */}
        <group>
          {furniture.map((item) => (
            <FurnitureWrapper
              key={item.id}
              item={item}
              isSelected={item.id === selectedFurnitureId}
              onClick={() => {
                onSelectFurniture(item.id);
                onSelectWall(null);
              }}
            />
          ))}
        </group>

        {/* Navigation Orbit controls */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.02}
          minDistance={2.5}
          maxDistance={12}
          target={[0, roomHeight / 2, 0]}
        />
      </Canvas>
    </div>
  );
}
