'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sky } from '@react-three/drei';
import * as THREE from 'three';

export type HouseViewMode = 'furnished' | 'grey';
export type HouseLightingMode = 'day' | 'night';
export type WalkthroughRoomPreset =
  | 'exterior-hero'
  | 'living-lounge'
  | 'formal-dining'
  | 'master-bedroom'
  | 'rooftop-solar';

export interface LuxuryVilla3DProps {
  viewMode: HouseViewMode;
  lightingMode: HouseLightingMode;
  cutaway?: boolean;
  showSolar?: boolean;
  plotPreset?: '5 Marla' | '10 Marla' | '1 Kanal';
  autoRotate?: boolean;
  cameraPreset?: WalkthroughRoomPreset;
  wallColorHex?: string;
  floorFinish?: 'travertine-marble' | 'porcelain-ivory' | 'warm-oak-wood' | 'charcoal-slate';
  furnitureRotationDeg?: number;
  furnitureScale?: number;
  sofaVariant?: 'l-curve' | 'compact-curve' | 'theatre-3pc';
  extraWardrobes?: number;
  className?: string;
}

const CAMERA_TARGETS: Record<
  WalkthroughRoomPreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  'exterior-hero': { pos: [9.8, 5.6, 15.2], look: [0, 1.4, 0.5] },
  'living-lounge': { pos: [-1.8, 3.8, 5.8], look: [-2.2, 0.2, 0.8] },
  'formal-dining': { pos: [5.4, 3.9, 1.2], look: [2.0, 0.1, -3.2] },
  'master-bedroom': { pos: [-0.8, 6.2, 2.2], look: [-1.9, 3.0, -2.5] },
  'rooftop-solar': { pos: [6.5, 11.5, 6.5], look: [-0.4, 5.0, -2.0] },
};

function SmoothCameraRig({
  preset,
  controlsRef,
  gentleFrontSway,
}: {
  preset: WalkthroughRoomPreset;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  controlsRef: React.RefObject<any>;
  gentleFrontSway: boolean;
}) {
  const { camera } = useThree();
  const prevPreset = useRef<WalkthroughRoomPreset>(preset);
  const transitionFrames = useRef<number>(0);
  const userInteracting = useRef<boolean>(false);

  if (prevPreset.current !== preset) {
    prevPreset.current = preset;
    transitionFrames.current = 55;
  }

  useFrame(({ clock }) => {
    if (transitionFrames.current > 0) {
      transitionFrames.current -= 1;
      const cfg = CAMERA_TARGETS[preset] ?? CAMERA_TARGETS['exterior-hero'];
      const targetPos = new THREE.Vector3(...cfg.pos);
      const targetLook = new THREE.Vector3(...cfg.look);
      camera.position.lerp(targetPos, 0.1);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetLook, 0.12);
        controlsRef.current.update();
      }
      return;
    }

    // Gentle front-facade architectural showcase sway (keeps front glass, pool & louvers in view!)
    if (gentleFrontSway && preset === 'exterior-hero' && !userInteracting.current) {
      const t = clock.getElapsedTime() * 0.28;
      const angle = Math.sin(t) * 0.42 + 0.22; // Front-right to front-left signature arc
      const radius = 17.5;
      const targetX = Math.sin(angle) * radius;
      const targetZ = Math.cos(angle) * radius;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.02);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.02);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        5.2 + Math.sin(t * 0.7) * 0.45,
        0.02
      );
      if (controlsRef.current) {
        controlsRef.current.update();
      }
    }
  });

  return null;
}

function ArchitecturalTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 1.3, 10]} />
        <meshStandardMaterial color="#5C4028" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.68, 16, 16]} />
        <meshStandardMaterial color="#2E5A3B" roughness={0.8} />
      </mesh>
      <mesh position={[0.28, 1.9, 0.18]} castShadow>
        <sphereGeometry args={[0.46, 14, 14]} />
        <meshStandardMaterial color="#3B6E4A" roughness={0.78} />
      </mesh>
    </group>
  );
}

function VillaGeometry({
  viewMode,
  lightingMode,
  cutaway = false,
  showSolar = true,
  plotPreset = '10 Marla',
  wallColorHex = '#F4EFE6',
  floorFinish = 'travertine-marble',
  furnitureRotationDeg = 0,
  furnitureScale = 1,
  sofaVariant = 'l-curve',
  extraWardrobes = 0,
}: Omit<LuxuryVilla3DProps, 'className' | 'autoRotate' | 'cameraPreset'>) {
  const groupRef = useRef<THREE.Group>(null);
  const isGrey = viewMode === 'grey';
  const isNight = lightingMode === 'night';

  const scaleFactor = useMemo(() => {
    if (plotPreset === '5 Marla') return [0.78, 0.94, 0.8] as [number, number, number];
    if (plotPreset === '1 Kanal') return [1.24, 1.05, 1.22] as [number, number, number];
    return [1, 1, 1] as [number, number, number];
  }, [plotPreset]);

  const interiorLightRef = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (interiorLightRef.current) {
      const base = isNight ? 3.2 : 1.1;
      interiorLightRef.current.intensity = base + Math.sin(clock.getElapsedTime() * 1.2) * 0.08;
    }
  });

  const columnPositions: Array<[number, number]> = [
    [-4.2, -5.2],
    [0, -5.2],
    [4.2, -5.2],
    [-4.2, -1.2],
    [0, -1.2],
    [4.2, -1.2],
    [-4.2, 2.8],
    [0, 2.8],
    [4.2, 2.8],
  ];

  const floorColors: Record<
    NonNullable<LuxuryVilla3DProps['floorFinish']>,
    { color: string; rough: number }
  > = {
    'travertine-marble': { color: '#EDE6D8', rough: 0.2 },
    'porcelain-ivory': { color: '#F7F6F2', rough: 0.15 },
    'warm-oak-wood': { color: '#8D5F3C', rough: 0.45 },
    'charcoal-slate': { color: '#393D45', rough: 0.52 },
  };

  const activeFloorStyle = floorColors[floorFinish];
  const stuccoColor = isGrey ? '#9ca3af' : '#F6F3EC';
  const travertineStone = isGrey ? '#8a8f98' : '#E6DEC8';
  const charcoalAccent = isGrey ? '#6b7280' : '#1E2026';
  const brickOrWallColor = isGrey ? '#9E4B37' : wallColorHex;
  const goldTrimColor = isGrey ? '#78716c' : '#C9A35B';
  const woodLouverColor = isGrey ? '#78716c' : '#82502E';
  const furnRotRad = (furnitureRotationDeg * Math.PI) / 180;

  return (
    <group ref={groupRef} scale={scaleFactor} position={[0, -1.65, 0]}>
      {/* PLOT SITE BASE */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[12.8, 0.36, 16.8]} />
        <meshStandardMaterial color={isGrey ? '#78716c' : '#E5DFD2'} roughness={0.8} />
      </mesh>

      {/* Manicured Emerald Front Lawn */}
      <mesh position={[-2.3, 0.02, 5.4]} receiveShadow>
        <boxGeometry args={[6.6, 0.08, 4.6]} />
        <meshStandardMaterial color={isGrey ? '#8C7A6B' : '#356343'} roughness={0.88} />
      </mesh>

      {/* Luxury Infinity Reflection Water Feature & Floating Travertine Stepping Stones */}
      {!isGrey && (
        <group position={[-0.9, 0.07, 4.55]}>
          <mesh receiveShadow>
            <boxGeometry args={[3.2, 0.06, 1.55]} />
            <meshPhysicalMaterial
              color={isNight ? '#1E6B7B' : '#3898A8'}
              roughness={0.08}
              metalness={0.15}
              clearcoat={1}
            />
          </mesh>
          {[-0.85, 0, 0.85].map((sx, i) => (
            <mesh key={`step-${i}`} position={[sx, 0.04, 0]} receiveShadow>
              <boxGeometry args={[0.58, 0.05, 0.48]} />
              <meshStandardMaterial color="#F4EFE6" roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {/* Landscaped Architectural Trees */}
      {!isGrey && (
        <>
          <ArchitecturalTree position={[-4.9, 0.05, 6.5]} />
          <ArchitecturalTree position={[-4.9, 0.05, 3.6]} />
          <ArchitecturalTree position={[5.1, 0.05, -6.2]} />
        </>
      )}

      {/* Stone Car Porch Driveway */}
      <mesh position={[3.2, 0.02, 5.3]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 4.9]} />
        <meshStandardMaterial color={isGrey ? '#71717a' : '#CFC8BA'} roughness={0.68} />
      </mesh>

      {/* Perimeter Boundary Walls + Luxury Front Gate Piers with Gold Slats */}
      <mesh position={[-6.25, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.2, 16.6]} />
        <meshStandardMaterial color={stuccoColor} roughness={0.65} />
      </mesh>
      <mesh position={[6.25, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.2, 16.6]} />
        <meshStandardMaterial color={stuccoColor} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.6, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[12.7, 1.2, 0.24]} />
        <meshStandardMaterial color={stuccoColor} roughness={0.65} />
      </mesh>
      {/* Front Architectural Boundary Wall & Brushed Gold Gate */}
      <mesh position={[-3.3, 0.55, 8.2]} castShadow receiveShadow>
        <boxGeometry args={[6.1, 1.1, 0.24]} />
        <meshStandardMaterial color={travertineStone} roughness={0.55} />
      </mesh>
      {!isGrey && (
        <group position={[3.1, 0.55, 8.2]}>
          <mesh position={[-2.1, 0.1, 0]} castShadow>
            <boxGeometry args={[0.38, 1.3, 0.38]} />
            <meshStandardMaterial color={charcoalAccent} />
          </mesh>
          <mesh position={[2.1, 0.1, 0]} castShadow>
            <boxGeometry args={[0.38, 1.3, 0.38]} />
            <meshStandardMaterial color={charcoalAccent} />
          </mesh>
          {[-0.25, 0, 0.25].map((gy, gi) => (
            <mesh key={`gate-${gi}`} position={[0, gy, 0]}>
              <boxGeometry args={[3.9, 0.08, 0.06]} />
              <meshStandardMaterial color={goldTrimColor} metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Plinth */}
      <mesh position={[0, 0.22, -1.1]} castShadow receiveShadow>
        <boxGeometry args={[9.3, 0.44, 9.5]} />
        <meshStandardMaterial color={isGrey ? '#6b7280' : '#DED8CA'} roughness={0.7} />
      </mesh>

      {/* 12 RCC Columns */}
      {columnPositions.map(([cx, cz], idx) => (
        <mesh
          key={`col-${idx}`}
          position={[cx, cutaway ? 2.6 : 3.45, cz]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.34, cutaway ? 4.4 : 6.1, 0.34]} />
          <meshStandardMaterial color={isGrey ? '#52525b' : stuccoColor} roughness={0.6} />
        </mesh>
      ))}

      {/* Ground Floor Walls with Side Feature Windows (No plain boxy blank walls!) */}
      <mesh position={[0, 1.95, -5.35]} castShadow receiveShadow>
        <boxGeometry args={[8.7, 3.05, 0.26]} />
        <meshStandardMaterial color={brickOrWallColor} roughness={0.7} />
      </mesh>
      {/* Left Ground Wall with Travertine Frame */}
      <mesh position={[-4.25, 1.95, -3.1]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 3.05, 4.5]} />
        <meshStandardMaterial color={travertineStone} roughness={0.6} />
      </mesh>
      <mesh position={[-4.25, 1.95, 1.8]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 3.05, 2.2]} />
        <meshStandardMaterial color={travertineStone} roughness={0.6} />
      </mesh>
      {/* Left Ground Panoramic Window */}
      {!isGrey && (
        <mesh position={[-4.25, 1.95, -0.1]}>
          <boxGeometry args={[0.08, 2.5, 1.9]} />
          <meshPhysicalMaterial
            color={isNight ? '#FFD79A' : '#8FB8D0'}
            transparent
            opacity={0.48}
            roughness={0.08}
          />
        </mesh>
      )}
      <mesh position={[4.25, 1.95, -1.8]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 3.05, 7.1]} />
        <meshStandardMaterial color={brickOrWallColor} roughness={0.7} />
      </mesh>

      {/* Double-Height Signature Walnut & Gold Pivot Entrance Door */}
      {!isGrey && !cutaway && (
        <group position={[0.65, 1.85, 2.86]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 2.75, 0.14]} />
            <meshStandardMaterial color="#5A371E" roughness={0.38} />
          </mesh>
          <mesh position={[0.38, 0, 0.1]}>
            <boxGeometry args={[0.05, 1.7, 0.05]} />
            <meshStandardMaterial color={goldTrimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Internal Partitions */}
      <mesh position={[0.1, 1.85, -2.6]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 2.85, 5.2]} />
        <meshStandardMaterial color={brickOrWallColor} roughness={0.8} />
      </mesh>
      <mesh position={[-2.1, 1.85, -1.1]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 2.85, 0.2]} />
        <meshStandardMaterial color={brickOrWallColor} roughness={0.8} />
      </mesh>

      {/* Ground Floor Active Finish */}
      <mesh position={[0, 0.46, -1.1]} receiveShadow>
        <boxGeometry args={[8.6, 0.06, 8.6]} />
        <meshStandardMaterial
          color={isGrey ? '#71717a' : activeFloorStyle.color}
          roughness={isGrey ? 0.9 : activeFloorStyle.rough}
          metalness={isGrey ? 0 : 0.08}
        />
      </mesh>

      {/* Staircase */}
      {Array.from({ length: 10 }).map((_, stepIdx) => (
        <mesh
          key={`stair-${stepIdx}`}
          position={[3.4, 0.65 + stepIdx * 0.28, -0.4 - stepIdx * 0.32]}
          castShadow
        >
          <boxGeometry args={[1.15, 0.14, 0.34]} />
          <meshStandardMaterial color={isGrey ? '#6b7280' : '#8A5A36'} roughness={0.6} />
        </mesh>
      ))}

      {/* Ground Floor Main Glazing */}
      {!isGrey && !cutaway && (
        <mesh position={[-2.15, 1.95, 2.85]}>
          <boxGeometry args={[4.1, 2.85, 0.08]} />
          <meshPhysicalMaterial
            color={isNight ? '#FFE5B4' : '#96BED4'}
            transparent
            opacity={0.42}
            roughness={0.08}
            metalness={0.12}
          />
        </mesh>
      )}

      {/* GROUND FLOOR DYNAMIC FANTAC 3D FURNITURE */}
      {!isGrey && (
        <group>
          <group
            position={[-2.3, 0.52, 1.15]}
            rotation={[0, furnRotRad, 0]}
            scale={[furnitureScale, furnitureScale, furnitureScale]}
          >
            {sofaVariant === 'theatre-3pc' ? (
              <>
                {[-0.85, 0, 0.85].map((sx, idx) => (
                  <mesh key={`th-${idx}`} position={[sx, 0.28, 0]} castShadow>
                    <boxGeometry args={[0.74, 0.54, 0.95]} />
                    <meshStandardMaterial color="#4A3525" roughness={0.5} />
                  </mesh>
                ))}
              </>
            ) : (
              <>
                <mesh position={[0, 0.22, 0]} castShadow>
                  <boxGeometry
                    args={[sofaVariant === 'compact-curve' ? 1.75 : 2.3, 0.42, 0.88]}
                  />
                  <meshStandardMaterial color="#DFD6C7" roughness={0.55} />
                </mesh>
                {sofaVariant === 'l-curve' && (
                  <mesh position={[-0.78, 0.22, 0.82]} castShadow>
                    <boxGeometry args={[0.82, 0.42, 1.1]} />
                    <meshStandardMaterial color="#DFD6C7" roughness={0.55} />
                  </mesh>
                )}
                <mesh position={[0, 0.54, -0.34]} castShadow>
                  <boxGeometry
                    args={[sofaVariant === 'compact-curve' ? 1.75 : 2.3, 0.38, 0.2]}
                  />
                  <meshStandardMaterial color="#D2C6B2" roughness={0.6} />
                </mesh>
              </>
            )}

            <mesh position={[0.25, 0.18, 0.9]} castShadow>
              <cylinderGeometry args={[0.48, 0.48, 0.32, 24]} />
              <meshStandardMaterial color="#F8F6F0" roughness={0.2} />
            </mesh>
            <mesh position={[0.25, 0.35, 0.9]}>
              <cylinderGeometry args={[0.5, 0.5, 0.03, 24]} />
              <meshStandardMaterial color={goldTrimColor} metalness={0.75} roughness={0.25} />
            </mesh>
          </group>

          {/* 8-Chair Dining Table Ensemble */}
          <group
            position={[2.05, 0.52, -3.2]}
            scale={[furnitureScale, furnitureScale, furnitureScale]}
          >
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[1.35, 0.08, 2.3]} />
              <meshStandardMaterial color="#F4EFE6" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.2, 0]} castShadow>
              <boxGeometry args={[0.5, 0.38, 1.2]} />
              <meshStandardMaterial color="#5C3A21" roughness={0.45} />
            </mesh>
            {[-0.7, 0, 0.7].map((cz, i) => (
              <React.Fragment key={`chair-pair-${i}`}>
                <mesh position={[-0.85, 0.26, cz]} castShadow>
                  <boxGeometry args={[0.38, 0.48, 0.38]} />
                  <meshStandardMaterial color="#C5A059" roughness={0.45} />
                </mesh>
                <mesh position={[0.85, 0.26, cz]} castShadow>
                  <boxGeometry args={[0.38, 0.48, 0.38]} />
                  <meshStandardMaterial color="#C5A059" roughness={0.45} />
                </mesh>
              </React.Fragment>
            ))}
          </group>
        </group>
      )}

      {/* First Floor Cantilevered Slab + Warm Cedar Wood Soffit + Glowing Cove LED Strip */}
      {!cutaway && (
        <group>
          <mesh position={[0.2, 3.56, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[9.9, 0.28, 10.7]} />
            <meshStandardMaterial color={stuccoColor} roughness={0.55} />
          </mesh>
          {!isGrey && (
            <>
              {/* Warm Teak Ceiling Soffit under Terrace & Porch */}
              <mesh position={[0.2, 3.41, 3.6]}>
                <boxGeometry args={[9.6, 0.03, 2.6]} />
                <meshStandardMaterial color="#7C4E2C" roughness={0.5} />
              </mesh>
              {/* Brushed Champagne Gold Fascia Band */}
              <mesh position={[0.2, 3.56, 5.01]}>
                <boxGeometry args={[9.92, 0.09, 0.05]} />
                <meshStandardMaterial color={goldTrimColor} metalness={0.8} roughness={0.22} />
              </mesh>
              {/* Emissive Warm 3000K Cove Light Strip */}
              <mesh position={[0.2, 3.43, 4.85]}>
                <boxGeometry args={[9.2, 0.03, 0.06]} />
                <meshStandardMaterial
                  color="#FFD89B"
                  emissive="#FFB347"
                  emissiveIntensity={isNight ? 2.4 : 0.75}
                />
              </mesh>
            </>
          )}
        </group>
      )}

      {cutaway && (
        <mesh position={[0.2, 3.55, -2.5]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 0.24, 5.8]} />
          <meshStandardMaterial color={activeFloorStyle.color} roughness={0.4} />
        </mesh>
      )}

      {/* Car Porch Travertine & Charcoal Feature Pillar */}
      <mesh position={[4.5, 1.9, 4.5]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 3.1, 0.42]} />
        <meshStandardMaterial color={charcoalAccent} roughness={0.45} />
      </mesh>

      {/* FIRST FLOOR ARCHITECTURAL VOLUME (Travertine + Corner Wrap Glazing + Teak Louvers on Front AND Side!) */}
      <group>
        <mesh position={[0, 5.05, -5.35]} castShadow receiveShadow>
          <boxGeometry args={[8.7, 2.75, 0.26]} />
          <meshStandardMaterial color={brickOrWallColor} roughness={0.7} />
        </mesh>

        {/* Left Upper Wall Framed in Travertine + Corner Wrap Panoramic Glass + Side Teak Louvers */}
        <mesh position={[-4.25, 5.05, -3.4]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 2.75, 3.9]} />
          <meshStandardMaterial color={travertineStone} roughness={0.55} />
        </mesh>
        {!isGrey && !cutaway && (
          <>
            {/* Wrap-around Corner Glass Window */}
            <mesh position={[-4.24, 5.05, 0.15]}>
              <boxGeometry args={[0.09, 2.45, 3.3]} />
              <meshPhysicalMaterial
                color={isNight ? '#FFE0A8' : '#8FB9D1'}
                transparent
                opacity={0.46}
                roughness={0.08}
              />
            </mesh>
            {/* Gold Vertical Mullion Accents on Side Suite */}
            {[-0.9, 0.15, 1.2].map((mz, mi) => (
              <mesh key={`smul-${mi}`} position={[-4.28, 5.05, mz]}>
                <boxGeometry args={[0.05, 2.5, 0.05]} />
                <meshStandardMaterial color={goldTrimColor} metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </>
        )}

        <mesh position={[4.25, 5.05, -1.8]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 2.75, 7.2]} />
          <meshStandardMaterial color={travertineStone} roughness={0.6} />
        </mesh>

        {/* Front Architectural Teak Louver Screen */}
        {!cutaway &&
          Array.from({ length: 9 }).map((_, idx) => (
            <mesh
              key={`louver-${idx}`}
              position={[-3.8 + idx * 0.28, 5.05, 2.35]}
              castShadow
            >
              <boxGeometry args={[0.09, 2.7, 0.18]} />
              <meshStandardMaterial color={woodLouverColor} roughness={0.5} />
            </mesh>
          ))}

        {/* Master Suite Interior */}
        {!isGrey && (
          <group position={[-1.9, 3.7, -2.5]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[2.1, 0.44, 2.2]} />
              <meshStandardMaterial color="#E8E2D5" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.95, -1.15]} castShadow>
              <boxGeometry args={[3.1, 1.8, 0.12]} />
              <meshStandardMaterial color="#5E3D26" roughness={0.45} />
            </mesh>
            {extraWardrobes > 0 && (
              <mesh position={[-1.9, 1.05, 0.1]} castShadow>
                <boxGeometry
                  args={[0.58, 2.1, Math.min(3.2, 1.2 + extraWardrobes * 0.55)]}
                />
                <meshStandardMaterial color="#4A3221" roughness={0.4} />
              </mesh>
            )}
          </group>
        )}

        {!isGrey && !cutaway && (
          <>
            <mesh position={[1.1, 5.0, 1.9]}>
              <boxGeometry args={[4.7, 2.65, 0.08]} />
              <meshPhysicalMaterial
                color={isNight ? '#FFE4B5' : '#95BFD6'}
                transparent
                opacity={0.44}
                roughness={0.08}
              />
            </mesh>
            <mesh position={[0.2, 4.15, 4.94]}>
              <boxGeometry args={[9.5, 0.95, 0.06]} />
              <meshPhysicalMaterial
                color="#C2DFEE"
                transparent
                opacity={0.34}
                roughness={0.08}
              />
            </mesh>
            {/* Gold Handrail Top Cap */}
            <mesh position={[0.2, 4.64, 4.94]}>
              <boxGeometry args={[9.54, 0.04, 0.08]} />
              <meshStandardMaterial color={goldTrimColor} metalness={0.85} roughness={0.2} />
            </mesh>
          </>
        )}

        {/* Roof Overhang, Gold Fascia & Solar Array */}
        {!cutaway && (
          <group>
            <mesh position={[-0.1, 6.55, -1.4]} castShadow receiveShadow>
              <boxGeometry args={[9.5, 0.3, 8.6]} />
              <meshStandardMaterial color={stuccoColor} roughness={0.6} />
            </mesh>
            <mesh position={[0.5, 6.72, 1.85]} castShadow>
              <boxGeometry args={[8.4, 0.2, 2.8]} />
              <meshStandardMaterial color={charcoalAccent} roughness={0.45} />
            </mesh>
            {!isGrey && (
              <mesh position={[0.5, 6.72, 3.26]}>
                <boxGeometry args={[8.42, 0.07, 0.05]} />
                <meshStandardMaterial color={goldTrimColor} metalness={0.8} roughness={0.22} />
              </mesh>
            )}

            {showSolar && !isGrey && (
              <group position={[-0.4, 6.86, -2.4]} rotation={[0.22, 0, 0]}>
                {[-2.2, -0.75, 0.7, 2.15].map((sx, sIdx) => (
                  <group key={`solar-${sIdx}`} position={[sx, 0, 0]}>
                    <mesh castShadow>
                      <boxGeometry args={[1.25, 0.06, 2.1]} />
                      <meshStandardMaterial
                        color="#102542"
                        metalness={0.65}
                        roughness={0.22}
                      />
                    </mesh>
                    <mesh position={[0, 0.035, 0]}>
                      <boxGeometry args={[1.28, 0.01, 2.13]} />
                      <meshStandardMaterial color="#94a3b8" wireframe />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
          </group>
        )}
      </group>

      {/* Warm Interior & Exterior Grazing Illumination (Active subtly in day & dramatically at night!) */}
      <group>
        <pointLight
          ref={interiorLightRef}
          position={[-1.5, 2.4, 0.8]}
          intensity={isNight ? 3.2 : 1.0}
          distance={12}
          color="#FFB86C"
        />
        {isNight && (
          <>
            <pointLight position={[1.8, 2.3, -2.5]} intensity={2.2} distance={9} color="#FFD29D" />
            <pointLight position={[-1.2, 5.2, 0.4]} intensity={2.8} distance={11} color="#FFC078" />
            <pointLight position={[-2.4, 3.3, 4.4]} intensity={1.9} distance={8} color="#F6C87A" />
            <pointLight position={[3.2, 3.2, 4.4]} intensity={1.9} distance={8} color="#F6C87A" />
          </>
        )}
      </group>
    </group>
  );
}

export default function LuxuryVilla3D({
  viewMode,
  lightingMode,
  cutaway = false,
  showSolar = true,
  plotPreset = '10 Marla',
  autoRotate = true,
  cameraPreset = 'exterior-hero',
  wallColorHex = '#F4EFE6',
  floorFinish = 'travertine-marble',
  furnitureRotationDeg = 0,
  furnitureScale = 1,
  sofaVariant = 'l-curve',
  extraWardrobes = 0,
  className = 'h-[520px] w-full',
}: LuxuryVilla3DProps) {
  const isNight = lightingMode === 'night';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl transition-colors duration-700 ${
        isNight
          ? 'bg-gradient-to-b from-[#0B101B] via-[#151E30] to-[#1E2430]'
          : 'bg-gradient-to-b from-[#DCE6F2] via-[#EFECE3] to-[#E3DDD0]'
      } ${className}`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [9.8, 5.6, 15.2], fov: 37, near: 0.1, far: 140 }}
      >
        {!isNight && (
          <Sky
            distance={450000}
            sunPosition={[16, 8, 12]}
            inclination={0.52}
            azimuth={0.25}
          />
        )}

        <ambientLight intensity={isNight ? 0.34 : 0.76} />
        <hemisphereLight
          color={isNight ? '#3B4C73' : '#FFFDF8'}
          groundColor={isNight ? '#121318' : '#C7BFA8'}
          intensity={isNight ? 0.4 : 0.68}
        />

        <directionalLight
          castShadow
          position={isNight ? [-10, 14, -8] : [14, 18, 14]}
          intensity={isNight ? 0.5 : 1.85}
          color={isNight ? '#93B4FF' : '#FFF4E0'}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <SmoothCameraRig
          preset={cameraPreset}
          controlsRef={controlsRef}
          gentleFrontSway={autoRotate}
        />

        <VillaGeometry
          viewMode={viewMode}
          lightingMode={lightingMode}
          cutaway={cutaway}
          showSolar={showSolar}
          plotPreset={plotPreset}
          wallColorHex={wallColorHex}
          floorFinish={floorFinish}
          furnitureRotationDeg={furnitureRotationDeg}
          furnitureScale={furnitureScale}
          sofaVariant={sofaVariant}
          extraWardrobes={extraWardrobes}
        />

        <ContactShadows
          position={[0, -1.82, 0]}
          opacity={isNight ? 0.62 : 0.38}
          scale={30}
          blur={2.1}
          far={8}
        />

        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          enableZoom={true}
          autoRotate={false}
          minDistance={3.5}
          maxDistance={28}
          maxPolarAngle={Math.PI / 2.02}
          target={[0, 1.4, 0.5]}
        />
      </Canvas>
    </div>
  );
}
