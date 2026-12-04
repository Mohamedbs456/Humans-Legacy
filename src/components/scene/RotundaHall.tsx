import { useEffect, useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { EXHIBITS, MERIDIAN_PAIRS } from '../../data/exhibits';
import { useMuseumStore } from '../../store/useMuseumStore';
import {
  createMeridianFloorSignTexture,
  createMuseumInscriptionTexture,
  createTerrazzoFloorTexture,
  createWallPanelTexture,
  createWingHeaderTexture,
} from './architecturalTextures';

const HALL_WIDTH = 27.2; // x = -13.6 (West) to +13.6 (East)
const HALF_W = HALL_WIDTH / 2;
const Z_NORTH = -17.6;
const Z_SOUTH = 26.0;
const HALL_LENGTH = Z_SOUTH - Z_NORTH; // 43.6
const HALL_CENTER_Z = (Z_NORTH + Z_SOUTH) / 2; // +4.2
const HALL_HEIGHT = 12.0;
const SKYLIGHT_WIDTH = 5.4;

/** Pilasters placed cleanly between every exhibit bay so sightlines stay wide open. */
const PILASTER_ZS = [-14.0, -7.6, -1.2, 5.2, 11.6, 18.0] as const;

export function RotundaHall() {
  const lowPowerMode = useMuseumStore((s) => s.lowPowerMode);
  const highContrast = useMuseumStore((s) => s.highContrast);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);

  const useReflectiveFloor = !lowPowerMode && !highContrast && !reducedMotion;

  const sideWallTex = useMemo(() => createWallPanelTexture(11, 2.5), []);
  const endWallTex = useMemo(() => createWallPanelTexture(7, 2.5), []);
  const floorTex = useMemo(() => createTerrazzoFloorTexture(8, 13), []);
  const inscriptionTex = useMemo(() => createMuseumInscriptionTexture(), []);
  const meridianSignTex = useMemo(() => createMeridianFloorSignTexture(), []);
  const westWingHeaderTex = useMemo(() => createWingHeaderTexture('past'), []);
  const eastWingHeaderTex = useMemo(() => createWingHeaderTexture('future'), []);

  useEffect(() => {
    return () => {
      sideWallTex?.dispose();
      endWallTex?.dispose();
      floorTex?.dispose();
      inscriptionTex?.dispose();
      meridianSignTex?.dispose();
      westWingHeaderTex?.dispose();
      eastWingHeaderTex?.dispose();
    };
  }, [
    sideWallTex,
    endWallTex,
    floorTex,
    inscriptionTex,
    meridianSignTex,
    westWingHeaderTex,
    eastWingHeaderTex,
  ]);

  return (
    <group name="meridian-2026-pavilion">
      {/* ============ Polished Dark Terrazzo Architectural Floor ============ */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, HALL_CENTER_Z]}
        receiveShadow
      >
        <planeGeometry args={[HALL_WIDTH, HALL_LENGTH]} />
        {useReflectiveFloor ? (
          <MeshReflectorMaterial
            mirror={0.32}
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.92}
            mixStrength={0.6}
            mixContrast={1.08}
            depthScale={0.5}
            minDepthThreshold={0.6}
            maxDepthThreshold={1.4}
            color="#191f2a"
            metalness={0.26}
            roughness={0.48}
            map={floorTex ?? undefined}
          />
        ) : (
          <meshStandardMaterial
            color="#171d27"
            roughness={0.64}
            metalness={0.22}
            map={floorTex ?? undefined}
          />
        )}
      </mesh>

      {/* ============ THE 2026 MERIDIAN — Central Recessed Floor Axis ============ */}
      <group name="the-2026-meridian" position={[0, 0.006, 0]}>
        {/* Dark honed basalt recessed Meridian channel */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.2]}>
          <planeGeometry args={[1.08, 36.4]} />
          <meshStandardMaterial
            color="#10141c"
            roughness={0.52}
            metalness={0.32}
          />
        </mesh>

        {/* West Edge Luminous Warm Brass Rail (2006–2026 Archive) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.53, 0.003, 2.2]}>
          <planeGeometry args={[0.045, 36.4]} />
          <meshStandardMaterial
            color="#e5a93c"
            emissive="#e5a93c"
            emissiveIntensity={0.85}
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>

        {/* East Edge Luminous Cool Ice-Cyan Rail (2026–2046 Horizon) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.53, 0.003, 2.2]}>
          <planeGeometry args={[0.045, 36.4]} />
          <meshStandardMaterial
            color="#67d5f7"
            emissive="#67d5f7"
            emissiveIntensity={0.85}
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>

        {/* Crisp Central Platinum Meridian Hairline (x = 0) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 2.2]}>
          <planeGeometry args={[0.032, 36.4]} />
          <meshBasicMaterial color="#ebe6da" toneMapped={false} />
        </mesh>

        {/* Architectural Floor Signage unobstructed in central aisle: ← 2006–2026 ARCHIVE | 2026 | 2026–2046 HORIZON → */}
        {meridianSignTex && (
          <group position={[0, 0.009, 5.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[8.4, 1.72]} />
              <meshBasicMaterial map={meridianSignTex} toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* Secondary Mid-Hall Meridian Compass Crest */}
        {meridianSignTex && (
          <group position={[0, 0.007, -14.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[7.4, 1.52]} />
              <meshBasicMaterial map={meridianSignTex} toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* 4 Inlaid Cross-Aisle Floor Lines Connecting Facing Pairs A, B, C, D */}
        {MERIDIAN_PAIRS.map((pair) => (
          <group key={`pair-line-${pair.id}`} position={[0, 0.002, pair.z]}>
            {/* West Wing warm brass inlaid runner (x = -4.68 to -0.54) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.61, 0, 0]}>
              <planeGeometry args={[4.14, 0.24]} />
              <meshStandardMaterial
                color="#1c212b"
                roughness={0.55}
                metalness={0.25}
              />
            </mesh>
            {[-0.12, 0.12].map((zOff) => (
              <mesh
                key={`w-${zOff}`}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[-2.61, 0.002, zOff]}
              >
                <planeGeometry args={[4.14, 0.022]} />
                <meshStandardMaterial
                  color="#e5a93c"
                  emissive="#d49635"
                  emissiveIntensity={0.35}
                  roughness={0.32}
                  metalness={0.85}
                />
              </mesh>
            ))}

            {/* East Wing cool ice-cyan inlaid runner (x = +0.54 to +4.68) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.61, 0, 0]}>
              <planeGeometry args={[4.14, 0.24]} />
              <meshStandardMaterial
                color="#1a222f"
                roughness={0.55}
                metalness={0.25}
              />
            </mesh>
            {[-0.12, 0.12].map((zOff) => (
              <mesh
                key={`e-${zOff}`}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[2.61, 0.002, zOff]}
              >
                <planeGeometry args={[4.14, 0.022]} />
                <meshStandardMaterial
                  color="#67d5f7"
                  emissive="#4cb8df"
                  emissiveIntensity={0.35}
                  roughness={0.32}
                  metalness={0.85}
                />
              </mesh>
            ))}

            {/* Central Meridian Pairing Node Ring at x = 0 */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
              <ringGeometry args={[0.26, 0.36, 36]} />
              <meshStandardMaterial
                color="#d8d2c5"
                roughness={0.28}
                metalness={0.85}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
              <circleGeometry args={[0.1, 24]} />
              <meshBasicMaterial color="#efe8d8" toneMapped={false} />
            </mesh>
          </group>
        ))}

        {/* Wing longitudinal gallery perimeter runner rails behind each row */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.6, 0, -1.2]}>
          <planeGeometry args={[0.04, 24.4]} />
          <meshStandardMaterial
            color="#c89a49"
            roughness={0.35}
            metalness={0.82}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6.6, 0, -1.2]}>
          <planeGeometry args={[0.04, 24.4]} />
          <meshStandardMaterial
            color="#7cc9e8"
            roughness={0.35}
            metalness={0.82}
          />
        </mesh>
      </group>

      {/* ============ Enclosing Symmetrical Limestone Walls ============ */}
      {/* West Wall (2006–2026 Archive) */}
      <mesh
        position={[-HALF_W, HALL_HEIGHT / 2, HALL_CENTER_Z]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[HALL_LENGTH, HALL_HEIGHT]} />
        <meshStandardMaterial
          color="#2a2d36"
          map={sideWallTex ?? undefined}
          roughness={0.84}
          metalness={0.12}
        />
      </mesh>
      {/* West Wall Recessed Baseboard & Warm Brass Cove Light */}
      <mesh position={[-HALF_W + 0.08, 0.24, HALL_CENTER_Z]}>
        <boxGeometry args={[0.16, 0.48, HALL_LENGTH]} />
        <meshStandardMaterial color="#151820" roughness={0.62} metalness={0.35} />
      </mesh>
      <mesh position={[-HALF_W + 0.14, 0.5, HALL_CENTER_Z]}>
        <boxGeometry args={[0.04, 0.045, HALL_LENGTH - 0.8]} />
        <meshBasicMaterial color="#e8c27e" toneMapped={false} />
      </mesh>
      <mesh position={[-HALF_W + 0.14, HALL_HEIGHT - 0.34, HALL_CENTER_Z]}>
        <boxGeometry args={[0.05, 0.055, HALL_LENGTH - 0.8]} />
        <meshStandardMaterial
          color="#f2d6a2"
          emissive="#e5b35c"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* East Wall (2026–2046 Horizon) */}
      <mesh
        position={[HALF_W, HALL_HEIGHT / 2, HALL_CENTER_Z]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[HALL_LENGTH, HALL_HEIGHT]} />
        <meshStandardMaterial
          color="#242e3d"
          map={sideWallTex ?? undefined}
          roughness={0.84}
          metalness={0.12}
        />
      </mesh>
      {/* East Wall Recessed Baseboard & Cool Ice-Cyan Cove Light */}
      <mesh position={[HALF_W - 0.08, 0.24, HALL_CENTER_Z]}>
        <boxGeometry args={[0.16, 0.48, HALL_LENGTH]} />
        <meshStandardMaterial color="#131923" roughness={0.62} metalness={0.35} />
      </mesh>
      <mesh position={[HALF_W - 0.14, 0.5, HALL_CENTER_Z]}>
        <boxGeometry args={[0.04, 0.045, HALL_LENGTH - 0.8]} />
        <meshBasicMaterial color="#8cdcf7" toneMapped={false} />
      </mesh>
      <mesh position={[HALF_W - 0.14, HALL_HEIGHT - 0.34, HALL_CENTER_Z]}>
        <boxGeometry args={[0.05, 0.055, HALL_LENGTH - 0.8]} />
        <meshStandardMaterial
          color="#cdeefc"
          emissive="#67d5f7"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* North Wall (Grand Monumental End Wall behind Pairs D) */}
      <mesh position={[0, HALL_HEIGHT / 2, Z_NORTH]} receiveShadow>
        <planeGeometry args={[HALL_WIDTH, HALL_HEIGHT]} />
        <meshStandardMaterial
          color="#262f3e"
          map={endWallTex ?? undefined}
          roughness={0.84}
          metalness={0.12}
        />
      </mesh>
      <mesh position={[0, 0.24, Z_NORTH + 0.08]}>
        <boxGeometry args={[HALL_WIDTH, 0.48, 0.16]} />
        <meshStandardMaterial color="#141922" roughness={0.62} metalness={0.35} />
      </mesh>

      {/* South Entrance Wall (behind Grand Entrance camera) */}
      <mesh
        position={[0, HALL_HEIGHT / 2, Z_SOUTH]}
        rotation={[0, Math.PI, 0]}
        receiveShadow
      >
        <planeGeometry args={[HALL_WIDTH, HALL_HEIGHT]} />
        <meshStandardMaterial
          color="#222a37"
          map={endWallTex ?? undefined}
          roughness={0.86}
          metalness={0.12}
        />
      </mesh>

      {/* High Architectural Wing Signage Ribbons on West & East Walls */}
      {westWingHeaderTex && (
        <group
          position={[-HALF_W + 0.18, 9.65, -1.2]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <mesh>
            <planeGeometry args={[12.8, 1.92]} />
            <meshBasicMaterial map={westWingHeaderTex} toneMapped={false} />
          </mesh>
        </group>
      )}
      {eastWingHeaderTex && (
        <group
          position={[HALF_W - 0.18, 9.65, -1.2]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <mesh>
            <planeGeometry args={[12.8, 1.92]} />
            <meshBasicMaterial map={eastWingHeaderTex} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* ============ 6 Pairs of Sculpted Columns & Transverse Coffered Beams ============ */}
      {PILASTER_ZS.map((pz) => (
        <group key={`frame-${pz}`} position={[0, 0, pz]}>
          {/* West Pilaster (Warm Brass Reveal) */}
          <mesh position={[-HALF_W + 0.42, HALL_HEIGHT / 2, 0]}>
            <boxGeometry args={[0.72, HALL_HEIGHT, 0.78]} />
            <meshStandardMaterial
              color="#232833"
              roughness={0.7}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[-HALF_W + 0.8, HALL_HEIGHT * 0.48, 0]}>
            <boxGeometry args={[0.045, HALL_HEIGHT * 0.74, 0.06]} />
            <meshStandardMaterial
              color="#f3dbb2"
              emissive="#e5b35c"
              emissiveIntensity={0.68}
              roughness={0.3}
            />
          </mesh>
          {[0.54, HALL_HEIGHT - 0.76].map((yPos) => (
            <mesh key={`wcap-${yPos}`} position={[-HALF_W + 0.42, yPos, 0]}>
              <boxGeometry args={[0.82, 0.1, 0.88]} />
              <meshStandardMaterial
                color="#cfa968"
                roughness={0.32}
                metalness={0.84}
              />
            </mesh>
          ))}

          {/* East Pilaster (Cool Silver / Ice-Cyan Reveal) */}
          <mesh position={[HALF_W - 0.42, HALL_HEIGHT / 2, 0]}>
            <boxGeometry args={[0.72, HALL_HEIGHT, 0.78]} />
            <meshStandardMaterial
              color="#202a38"
              roughness={0.7}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[HALF_W - 0.8, HALL_HEIGHT * 0.48, 0]}>
            <boxGeometry args={[0.045, HALL_HEIGHT * 0.74, 0.06]} />
            <meshStandardMaterial
              color="#d4f1fc"
              emissive="#67d5f7"
              emissiveIntensity={0.68}
              roughness={0.3}
            />
          </mesh>
          {[0.54, HALL_HEIGHT - 0.76].map((yPos) => (
            <mesh key={`ecap-${yPos}`} position={[HALF_W - 0.42, yPos, 0]}>
              <boxGeometry args={[0.82, 0.1, 0.88]} />
              <meshStandardMaterial
                color="#b8cadb"
                roughness={0.28}
                metalness={0.86}
              />
            </mesh>
          ))}

          {/* Sculpted Transverse Ceiling Coffer Beam Spanning West-to-East */}
          <mesh position={[0, HALL_HEIGHT - 0.42, 0]}>
            <boxGeometry args={[HALL_WIDTH - 0.4, 0.44, 0.38]} />
            <meshStandardMaterial
              color="#1e2633"
              roughness={0.64}
              metalness={0.28}
            />
          </mesh>
          {/* Subtle architectural linear ceiling cove light alongside beam */}
          <mesh position={[-7.6, HALL_HEIGHT - 0.66, 0]}>
            <boxGeometry args={[9.0, 0.04, 0.08]} />
            <meshStandardMaterial
              color="#f3dfc0"
              emissive="#e4be7e"
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh position={[7.6, HALL_HEIGHT - 0.66, 0]}>
            <boxGeometry args={[9.0, 0.04, 0.08]} />
            <meshStandardMaterial
              color="#d2ecfa"
              emissive="#7bd7f7"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      ))}

      {/* ============ 8 Clean Architectural Bay Alcoves (4 West, 4 East) ============ */}
      {EXHIBITS.map((exhibit) => {
        const isPast = exhibit.wing === 'past';
        const wx = isPast ? -HALF_W + 0.16 : HALF_W - 0.16;
        const rotY = isPast ? Math.PI / 2 : -Math.PI / 2;
        const pz = exhibit.pedestalPosition[2];
        const trimColor = isPast ? '#e5a93c' : '#67d5f7';

        return (
          <group
            key={`alcove-${exhibit.id}`}
            position={[wx, 0, pz]}
            rotation={[0, rotY, 0]}
          >
            {/* Dark architectural alcove monolith behind pedestal */}
            <mesh position={[0, 4.3, 0]}>
              <boxGeometry args={[4.8, 7.4, 0.22]} />
              <meshStandardMaterial
                color={isPast ? '#1c1d24' : '#18202c'}
                roughness={0.76}
                metalness={0.2}
              />
            </mesh>

            {/* Acoustic architectural slats framing each bay */}
            {[-2.1, -1.84, 1.84, 2.1].map((sx) => (
              <mesh key={sx} position={[sx, 4.3, 0.15]}>
                <boxGeometry args={[0.09, 7.0, 0.1]} />
                <meshStandardMaterial
                  color="#2a3240"
                  roughness={0.55}
                  metalness={0.35}
                />
              </mesh>
            ))}

            {/* Subtle top bay accent cove bar matching wing palette */}
            <mesh position={[0, 7.88, 0.15]}>
              <boxGeometry args={[3.9, 0.055, 0.08]} />
              <meshStandardMaterial
                color={trimColor}
                emissive={trimColor}
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
          </group>
        );
      })}

      {/* ============ Monumental North-Wall 40-Year Dedication Frieze ============ */}
      {inscriptionTex && (
        <group
          name="museum-center-dedication"
          position={[0, 6.45, Z_NORTH + 0.28]}
        >
          <mesh>
            <boxGeometry args={[11.45, 4.86, 0.24]} />
            <meshStandardMaterial
              color="#171d28"
              roughness={0.62}
              metalness={0.35}
            />
          </mesh>

          {/* Top & bottom dual-tone metal moldings */}
          {[2.45, -2.45].map((yOff) => (
            <mesh key={yOff} position={[0, yOff, 0.08]}>
              <boxGeometry args={[11.6, 0.08, 0.16]} />
              <meshStandardMaterial
                color="#c8b89b"
                roughness={0.3}
                metalness={0.85}
              />
            </mesh>
          ))}

          {/* Overhead museum picture-light bar */}
          <mesh position={[0, 2.74, 0.36]}>
            <boxGeometry args={[8.2, 0.06, 0.1]} />
            <meshStandardMaterial
              color="#252e3c"
              roughness={0.4}
              metalness={0.75}
            />
          </mesh>
          <mesh position={[0, 2.71, 0.36]}>
            <boxGeometry args={[7.9, 0.025, 0.06]} />
            <meshBasicMaterial color="#f5e7cb" toneMapped={false} />
          </mesh>

          <mesh position={[0, 0, 0.13]}>
            <planeGeometry args={[11.16, 4.68]} />
            <meshBasicMaterial map={inscriptionTex} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* ============ Sculpted Coffered Ceiling & Longitudinal 2026 Meridian Skylight ============ */}
      {/* West & East Ceiling Slabs flanking the central longitudinal skylight */}
      <mesh
        position={[-(SKYLIGHT_WIDTH / 2 + (HALL_WIDTH - SKYLIGHT_WIDTH) / 4), HALL_HEIGHT, HALL_CENTER_Z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[(HALL_WIDTH - SKYLIGHT_WIDTH) / 2, HALL_LENGTH]} />
        <meshStandardMaterial color="#171d27" roughness={0.88} metalness={0.12} />
      </mesh>
      <mesh
        position={[SKYLIGHT_WIDTH / 2 + (HALL_WIDTH - SKYLIGHT_WIDTH) / 4, HALL_HEIGHT, HALL_CENTER_Z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[(HALL_WIDTH - SKYLIGHT_WIDTH) / 2, HALL_LENGTH]} />
        <meshStandardMaterial color="#161d28" roughness={0.88} metalness={0.12} />
      </mesh>

      {/* Longitudinal Skylight Frame Rails (Warm Brass West Rim / Silver-Cyan East Rim) */}
      <mesh position={[-SKYLIGHT_WIDTH / 2, HALL_HEIGHT - 0.14, HALL_CENTER_Z]}>
        <boxGeometry args={[0.16, 0.28, HALL_LENGTH]} />
        <meshStandardMaterial color="#cfa968" roughness={0.32} metalness={0.84} />
      </mesh>
      <mesh position={[SKYLIGHT_WIDTH / 2, HALL_HEIGHT - 0.14, HALL_CENTER_Z]}>
        <boxGeometry args={[0.16, 0.28, HALL_LENGTH]} />
        <meshStandardMaterial color="#b8cadb" roughness={0.28} metalness={0.86} />
      </mesh>

      {/* Illuminated Daylight Skylight Diffuser Panel running above the 2026 Meridian */}
      <mesh
        position={[0, HALL_HEIGHT + 0.26, HALL_CENTER_Z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[SKYLIGHT_WIDTH + 0.2, HALL_LENGTH]} />
        <meshBasicMaterial color="#273954" />
      </mesh>

      {/* Twin Suspended Gallery Lighting Track Rails over West & East Exhibit Rows */}
      {[-6.6, 6.6].map((tx) => (
        <mesh key={`track-${tx}`} position={[tx, 8.2, -1.2]}>
          <boxGeometry args={[0.09, 0.09, 25.5]} />
          <meshStandardMaterial
            color="#1f2632"
            roughness={0.45}
            metalness={0.75}
          />
        </mesh>
      ))}
    </group>
  );
}
