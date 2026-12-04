import type {
  BioConcreteStage,
  ExhibitId,
  GenAIPrompt,
  NanobotStage,
  NeuralIntent,
  PrintModel,
} from '../../types/museum';
import { DYSON_SATELLITES, DYSON_SHELLS } from '../../data/dysonSwarm';

interface ExhibitSchematicsSVGProps {
  exhibitId: ExhibitId;
  activated: boolean;
  cutaway: boolean;
  nanobotStage?: NanobotStage;
  genAIPrompt?: GenAIPrompt;
  neuralIntent?: NeuralIntent;
  printModel?: PrintModel;
  printProgress?: number;
  bioConcreteStage?: BioConcreteStage;
  selectedComponentId: string | null;
  selectedSatelliteIndex: number | null;
  highContrast: boolean;
  reducedMotion: boolean;
  onSelectComponent: (componentId: string) => void;
  onSelectSatellite: (index: number) => void;
}

export function ExhibitSchematicsSVG({
  exhibitId,
  activated,
  cutaway,
  nanobotStage = 1,
  genAIPrompt = 'dome',
  neuralIntent = 'cursor',
  printModel = 'vase',
  printProgress = 0.45,
  bioConcreteStage = 0,
  selectedComponentId,
  selectedSatelliteIndex,
  highContrast,
  reducedMotion,
  onSelectComponent,
  onSelectSatellite,
}: ExhibitSchematicsSVGProps) {
  const strokeMain = highContrast ? '#ffffff' : '#c8b590';
  const strokeMuted = highContrast ? '#cccccc' : '#4b5568';
  const accentHighlight = highContrast ? '#ffd60a' : '#f3d082';
  const gridStroke = highContrast
    ? 'rgba(255,255,255,0.14)'
    : 'rgba(255,255,255,0.05)';

  const isSelected = (id: string) => selectedComponentId === id;

  return (
    <svg
      viewBox="0 0 640 380"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Interactive architectural technical schematic for ${exhibitId}`}
    >
      <defs>
        <pattern
          id="museum-blueprint-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke={gridStroke}
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Architectural blueprint backdrop */}
      <rect width="640" height="380" rx="12" fill={highContrast ? '#000000' : '#0c1018'} />
      <rect width="640" height="380" rx="12" fill="url(#museum-blueprint-grid)" />

      {/* Technical border & corner marks */}
      <rect
        x="12"
        y="12"
        width="616"
        height="356"
        rx="8"
        fill="none"
        stroke={strokeMuted}
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* ===================== WEST WING W1: GENERATIVE AI TENSOR SUPERCHIP (2022) ===================== */}
      {exhibitId === 'generative-ai' && (
        <g>
          <text
            x="28"
            y="38"
            fill="#f0bc62"
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY W1 (2022) · AI TENSOR SUPERCHIP · PROMPT: {genAIPrompt.toUpperCase()}
          </text>

          {/* Organic PCB Substrate & Gold Micro-Bus Traces + 6 HBM3e Memory Stacks */}
          <g
            onClick={() => onSelectComponent('input-token-layer')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select HBM3e Memory and Input Token Bus"
          >
            <rect
              x="128"
              y="186"
              width="384"
              height="162"
              rx="10"
              fill="#12161e"
              stroke={isSelected('input-token-layer') ? accentHighlight : '#d8ae56'}
              strokeWidth={isSelected('input-token-layer') ? 3.5 : 2}
            />
            {/* Gold PCB Bus Traces */}
            {[212, 240, 268, 296, 324].map((ty) => (
              <g key={`bus-${ty}`} opacity="0.55">
                <line x1="138" y1={ty} x2="216" y2={ty} stroke="#d8ae56" strokeWidth="1.4" />
                <line x1="424" y1={ty} x2="502" y2={ty} stroke="#d8ae56" strokeWidth="1.4" />
              </g>
            ))}
            {/* 6 Stacked HBM3e Memory Modules */}
            {[204, 248, 292].map((hy) => (
              <g key={`hbm-row-${hy}`}>
                <rect x="168" y={hy} width="46" height="34" rx="4" fill="#252c38" stroke="#e0b354" strokeWidth="1.4" />
                <rect x="426" y={hy} width="46" height="34" rx="4" fill="#252c38" stroke="#e0b354" strokeWidth="1.4" />
              </g>
            ))}
            <text x="148" y="340" fill="#e5a93c" fontSize="9.5" fontFamily="ui-monospace, monospace">
              6× HBM3e + TOKEN BUS
            </text>
          </g>

          {/* Central Mirror-Black Silicon Interposer & 4×4 Tensor Core Matrix */}
          <g
            onClick={() => onSelectComponent('latent-attention-core')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Tensor Core Attention Silicon Die"
          >
            <rect
              x="232"
              y="198"
              width="176"
              height="136"
              rx="6"
              fill="#181f2b"
              stroke={isSelected('latent-attention-core') ? accentHighlight : '#f5b942'}
              strokeWidth={isSelected('latent-attention-core') ? 3.5 : 2}
            />
            {/* 4×4 Luminous Golden Tensor Compute Tiles */}
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`svg-tile-${r}-${c}`}
                  x={248 + c * 38}
                  y={212 + r * 28}
                  width="28"
                  height="20"
                  rx="3"
                  fill={activated ? '#ffe09a' : '#e5a93c'}
                  opacity={cutaway ? 0.95 : 0.72}
                />
              )),
            )}
            {!cutaway && (
              <rect
                x="228"
                y="194"
                width="184"
                height="144"
                rx="6"
                fill="rgba(184,194,206,0.12)"
                stroke="#94a3b8"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
            )}
            <text x="416" y="340" fill="#f5cb73" fontSize="9.5" fontFamily="ui-monospace, monospace">
              16× TENSOR CORES
            </text>
          </g>

          {/* Projection Beam & Apex Holographic Output Sculpture */}
          <g
            onClick={() => onSelectComponent('generative-output-matrix')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Generative Output Matrix"
          >
            <polygon
              points="266,196 374,196 364,132 276,132"
              fill="rgba(245,185,66,0.12)"
            />
            <circle
              cx="320"
              cy="104"
              r="46"
              fill="rgba(245,185,66,0.08)"
              stroke={isSelected('generative-output-matrix') ? accentHighlight : '#d4a84b'}
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            {genAIPrompt === 'dome' && (
              <g>
                <path d="M 284 118 A 36 36 0 0 1 356 118 Z" fill="rgba(245,185,66,0.38)" stroke="#ffe8b0" strokeWidth="2" />
                <line x1="320" y1="82" x2="320" y2="118" stroke="#ffe8b0" strokeWidth="1.2" />
              </g>
            )}
            {genAIPrompt === 'wave' && (
              <g>
                <path d="M 282 104 Q 300 84 320 104 T 358 104" fill="none" stroke="#ffe8b0" strokeWidth="2.5" />
                <path d="M 282 114 Q 300 94 320 114 T 358 114" fill="none" stroke="#f5b942" strokeWidth="1.8" />
                <path d="M 282 94 Q 300 74 320 94 T 358 94" fill="none" stroke="#f5b942" strokeWidth="1.5" />
              </g>
            )}
            {genAIPrompt === 'lattice' && (
              <g stroke="#ffe8b0" strokeWidth="1.6" fill="#f5b942">
                <line x1="320" y1="78" x2="294" y2="104" />
                <line x1="320" y1="78" x2="346" y2="104" />
                <line x1="294" y1="104" x2="320" y2="128" />
                <line x1="346" y1="104" x2="320" y2="128" />
                <line x1="294" y1="104" x2="346" y2="104" />
                <circle cx="320" cy="78" r="5" />
                <circle cx="294" cy="104" r="5" />
                <circle cx="346" cy="104" r="5" />
                <circle cx="320" cy="128" r="5" />
                <circle cx="320" cy="104" r="6" fill="#fffbeb" />
              </g>
            )}
            <text x="380" y="108" fill="#fde68a" fontSize="10" fontFamily="ui-monospace, monospace">
              HOLOGRAM: {genAIPrompt.toUpperCase()}
            </text>
          </g>
        </g>
      )}

      {/* ===================== WEST WING W2: NEURAL CHIPS / BCI (2024) ===================== */}
      {exhibitId === 'neural-chip' && (
        <g>
          <text
            x="28"
            y="38"
            fill="#f0bc62"
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY W2 (2024) · INTRACORTICAL BCI · DECODED INTENT: {neuralIntent.toUpperCase()}
          </text>

          {/* Translucent Frosted Brain Silhouette */}
          <path
            d="M 215 245 C 185 205 190 125 258 106 C 308 92 388 98 424 142 C 455 180 444 246 404 264 C 378 276 356 266 340 278 L 328 326 L 298 326 L 294 276 C 254 276 232 266 215 245 Z"
            fill={cutaway ? 'rgba(207,220,240,0.08)' : 'rgba(207,220,240,0.16)'}
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray={cutaway ? '6 4' : 'none'}
          />

          {/* Active Cortical Firing Zone */}
          <circle
            cx={neuralIntent === 'speech' ? 380 : neuralIntent === 'grip' ? 286 : 336}
            cy={neuralIntent === 'speech' ? 202 : neuralIntent === 'grip' ? 168 : 176}
            r="26"
            fill={
              neuralIntent === 'cursor'
                ? 'rgba(56,189,248,0.32)'
                : neuralIntent === 'speech'
                  ? 'rgba(245,185,66,0.34)'
                  : 'rgba(52,211,153,0.34)'
            }
            className={reducedMotion ? '' : 'animate-pulse'}
          />

          {/* Flexible Golden Micro-Electrode Filaments */}
          <g
            onClick={() => onSelectComponent('micro-electrodes')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Flexible Gold Micro-Electrodes"
          >
            {[296, 314, 330, 346, 362, 378].map((ex, idx) => (
              <path
                key={`el-${ex}`}
                d={`M 336 112 Q ${336 + (ex - 336) * 0.6} 152 ${ex} ${188 + (idx % 3) * 24}`}
                fill="none"
                stroke={isSelected('micro-electrodes') ? accentHighlight : '#e2b658'}
                strokeWidth={isSelected('micro-electrodes') ? 3 : 1.8}
              />
            ))}
            <text x="456" y="210" fill="#e2b658" fontSize="10" fontFamily="ui-monospace, monospace">
              1,024× 5 µm THREADS
            </text>
          </g>

          {/* Coin-Sized Titanium Neural Processor (realistic scale) */}
          <g
            onClick={() => onSelectComponent('neural-processor')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Coin-Sized Titanium Neural Processor"
          >
            <rect
              x="316"
              y="97"
              width="40"
              height="14"
              rx="6"
              fill="#cbd5e1"
              stroke={isSelected('neural-processor') ? accentHighlight : '#475569'}
              strokeWidth={isSelected('neural-processor') ? 2.5 : 1.4}
            />
            <rect x="326" y="100" width="20" height="8" rx="3" fill="#f5b942" />
            <text x="236" y="102" textAnchor="end" fill="#cbd5e1" fontSize="10" fontFamily="ui-monospace, monospace">
              COIN TITANIUM CHIP
            </text>
          </g>

          {/* Wireless Telemetry Rings */}
          <g
            onClick={() => onSelectComponent('wireless-transceiver')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Wireless Telemetry Transceiver"
          >
            {[24, 42, 60].map((r) => (
              <path
                key={`rf-${r}`}
                d={`M ${336 - r} ${84 - r * 0.22} A ${r} ${r} 0 0 1 ${336 + r} ${84 - r * 0.22}`}
                fill="none"
                stroke={isSelected('wireless-transceiver') ? accentHighlight : '#5ce1ff'}
                strokeWidth={isSelected('wireless-transceiver') ? 2.6 : 1.6}
                opacity={activated ? 0.9 : 0.45}
              />
            ))}
            <text x="412" y="76" fill="#7dd3fc" fontSize="10" fontFamily="ui-monospace, monospace">
              WIRELESS TELEMETRY (14 ms)
            </text>
          </g>
        </g>
      )}

      {/* ===================== WEST WING W3: MODERN 3D PRINTING (2015–2025) ===================== */}
      {exhibitId === 'printing-3d' && (
        <g>
          <text
            x="28"
            y="38"
            fill="#f0bc62"
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY W3 (2015–2025) · COREXY ADDITIVE PRINTER · {printModel.toUpperCase()} ({Math.round(printProgress * 100)}%)
          </text>

          {/* Enclosed CoreXY Aluminum Frame */}
          <rect
            x="164"
            y="66"
            width="312"
            height="276"
            rx="10"
            fill={cutaway ? 'rgba(255,255,255,0.02)' : 'rgba(148,163,184,0.08)'}
            stroke="#94a3b8"
            strokeWidth="4"
            strokeDasharray={cutaway ? '8 4' : 'none'}
          />

          {/* Heated PEI Build Plate */}
          <rect x="204" y="304" width="232" height="14" rx="3" fill="#262c37" stroke="#e08e36" strokeWidth="1.5" />

          {/* Stacked Horizontal Printed Layers (driven live by printProgress) */}
          {Array.from({ length: Math.round(printProgress * 18) }).map((_, idx) => {
            const u = idx / 17;
            const w =
              printModel === 'vase'
                ? 88 + Math.sin(u * Math.PI) * 56
                : printModel === 'gear'
                  ? 136
                  : 120;
            const y = 296 - idx * 9;
            return (
              <rect
                key={`svg-layer-${idx}`}
                x={320 - w / 2}
                y={y}
                width={w}
                height="7"
                rx="2"
                fill={
                  printModel === 'vase'
                    ? '#e59f3c'
                    : printModel === 'gear'
                      ? '#e8e2d4'
                      : '#2fa8a0'
                }
                stroke="#141820"
                strokeWidth="0.8"
              />
            );
          })}

          {/* CoreXY Horizontal Motion Gantry */}
          <g
            onClick={() => onSelectComponent('corexy-gantry')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select CoreXY Motion Gantry"
          >
            <line
              x1="172"
              y1={Math.max(98, 286 - Math.round(printProgress * 18) * 9 - 20)}
              x2="468"
              y2={Math.max(98, 286 - Math.round(printProgress * 18) * 9 - 20)}
              stroke={isSelected('corexy-gantry') ? accentHighlight : '#dce3ec'}
              strokeWidth={isSelected('corexy-gantry') ? 6 : 4}
            />
          </g>

          {/* High-Flow Hotend & Nozzle */}
          <g
            onClick={() => onSelectComponent('hotend-nozzle')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select High-Flow Hotend and Nozzle"
          >
            <rect
              x="298"
              y={Math.max(82, 286 - Math.round(printProgress * 18) * 9 - 34)}
              width="44"
              height="26"
              rx="4"
              fill="#2c3442"
              stroke={isSelected('hotend-nozzle') ? accentHighlight : '#cbd5e1'}
              strokeWidth={isSelected('hotend-nozzle') ? 3 : 1.5}
            />
            <polygon
              points={`312,${Math.max(108, 286 - Math.round(printProgress * 18) * 9 - 8)} 328,${Math.max(108, 286 - Math.round(printProgress * 18) * 9 - 8)} 320,${Math.max(120, 286 - Math.round(printProgress * 18) * 9 + 4)}`}
              fill="#ff8a3d"
            />
          </g>

          {/* Multi-Color Filament Spools & Feed Tubes */}
          <g
            onClick={() => onSelectComponent('filament-system')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Multi-Color Filament System"
          >
            {[
              { cy: 132, color: '#e59f3c' },
              { cy: 184, color: '#e8e2d4' },
              { cy: 236, color: '#2fa8a0' },
            ].map((sp, i) => (
              <g key={`sp-${i}`}>
                <circle
                  cx="104"
                  cy={sp.cy}
                  r="20"
                  fill={sp.color}
                  stroke={isSelected('filament-system') ? accentHighlight : '#1f2937'}
                  strokeWidth={isSelected('filament-system') ? 3 : 2}
                />
                <circle cx="104" cy={sp.cy} r="7" fill="#0f141e" />
                <path
                  d={`M 124 ${sp.cy} Q 152 ${sp.cy - 40} 312 86`}
                  fill="none"
                  stroke={sp.color}
                  strokeWidth="1.6"
                  opacity="0.7"
                />
              </g>
            ))}
            <text x="104" y="280" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="ui-monospace, monospace">
              MULTI-COLOR
            </text>
          </g>
        </g>
      )}

      {/* ===================== WEST WING W4: SELF-HEALING BIO-CONCRETE (2015) ===================== */}
      {exhibitId === 'bio-concrete' && (
        <g>
          <text
            x="28"
            y="38"
            fill="#f0bc62"
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY W4 (2015) · BIO-CONCRETE MATRIX · STAGE {bioConcreteStage} (
            {bioConcreteStage === 0
              ? 'INTACT'
              : bioConcreteStage === 1
                ? 'CRACKED'
                : bioConcreteStage === 2
                  ? 'RAINWATER BIO-ACTIVATION'
                  : 'CALCITE SEALED'}
            )
          </text>

          {/* Left & Right Structural Concrete Halves */}
          <g
            onClick={() => onSelectComponent('aggregate-matrix')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Structural Aggregate Matrix"
          >
            <path
              d={
                bioConcreteStage >= 1
                  ? 'M 116 122 L 306 122 L 294 176 L 310 226 L 296 296 L 116 296 Z'
                  : 'M 116 122 L 320 122 L 320 296 L 116 296 Z'
              }
              fill={cutaway ? 'rgba(154,160,166,0.34)' : 'rgba(154,160,166,0.68)'}
              stroke={isSelected('aggregate-matrix') ? accentHighlight : '#cbd5e1'}
              strokeWidth={isSelected('aggregate-matrix') ? 3 : 1.6}
            />
            <path
              d={
                bioConcreteStage >= 1
                  ? 'M 334 122 L 524 122 L 524 296 L 324 296 L 338 226 L 322 176 Z'
                  : 'M 320 122 L 524 122 L 524 296 L 320 296 Z'
              }
              fill={cutaway ? 'rgba(154,160,166,0.34)' : 'rgba(154,160,166,0.68)'}
              stroke={isSelected('aggregate-matrix') ? accentHighlight : '#cbd5e1'}
              strokeWidth={isSelected('aggregate-matrix') ? 3 : 1.6}
            />
          </g>

          {/* Stage 2 Rainwater Trickle */}
          {bioConcreteStage === 2 && (
            <g>
              {[308, 320, 332].map((rx, idx) => (
                <g key={`rain-${rx}`}>
                  <line
                    x1={rx}
                    y1={72 + idx * 8}
                    x2={rx}
                    y2="138"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                  />
                  <circle cx={rx} cy={156 + idx * 36} r="4.5" fill="#7dd3fc" />
                </g>
              ))}
              <text x="320" y="64" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="ui-monospace, monospace">
                RAINWATER INGRESS (H₂O + O₂)
              </text>
            </g>
          )}

          {/* Embedded Bacillus Micro-Capsules */}
          <g
            onClick={() => onSelectComponent('bacillus-capsules')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Dormant Bacillus Capsules"
          >
            {[
              [172, 162, false],
              [232, 236, false],
              [430, 174, false],
              [472, 250, false],
              [286, 168, true],
              [290, 238, true],
              [346, 174, true],
              [344, 242, true],
            ].map(([cx, cy, near], i) => {
              const awakened = near && bioConcreteStage === 2;
              return (
                <ellipse
                  key={`cap-${i}`}
                  cx={cx as number}
                  cy={cy as number}
                  rx="11"
                  ry="6.5"
                  fill={awakened ? '#34d399' : '#e5a93c'}
                  stroke={isSelected('bacillus-capsules') ? accentHighlight : '#1f2937'}
                  strokeWidth={isSelected('bacillus-capsules') ? 2.5 : 1.2}
                  className={awakened && !reducedMotion ? 'animate-pulse' : ''}
                />
              );
            })}
            <text x="172" y="330" textAnchor="middle" fill="#e5a93c" fontSize="10" fontFamily="ui-monospace, monospace">
              BACILLUS + CALCIUM LACTATE
            </text>
          </g>

          {/* Stage 3 Off-White Limestone Calcite Seal */}
          {bioConcreteStage === 3 && (
            <g
              onClick={() => onSelectComponent('calcite-seal')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="Select Calcite Crystal Seal"
            >
              <polygon
                points="306,124 334,124 322,176 338,226 324,294 296,294 310,226 294,176"
                fill="#f2eee4"
                stroke={isSelected('calcite-seal') ? accentHighlight : '#d4c8aa'}
                strokeWidth={isSelected('calcite-seal') ? 3 : 1.5}
              />
              <text x="454" y="330" textAnchor="middle" fill="#f2eee4" fontSize="10" fontFamily="ui-monospace, monospace">
                CaCO₃ LIMESTONE SEALED
              </text>
            </g>
          )}
        </g>
      )}

      {/* ===================== EXHIBIT 1: QUANTUM COMPUTER ===================== */}
      {exhibitId === 'quantum-computer' && (
        <g>
          <text
            x="28"
            y="38"
            fill={strokeMain}
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY E1 (2040) · CRYOGENIC QUANTUM PROCESSOR · {cutaway ? 'CUTAWAY OPEN' : 'VESSEL SEALED'}
          </text>

          {/* Outer Support Frame */}
          <line x1="168" y1="68" x2="472" y2="68" stroke={strokeMuted} strokeWidth="6" strokeLinecap="round" />
          <line x1="184" y1="71" x2="184" y2="338" stroke={strokeMuted} strokeWidth="4" />
          <line x1="456" y1="71" x2="456" y2="338" stroke={strokeMuted} strokeWidth="4" />
          <line x1="164" y1="338" x2="476" y2="338" stroke={strokeMuted} strokeWidth="6" strokeLinecap="round" />

          {/* Cryostat Split Shell */}
          <g
            onClick={() => onSelectComponent('cryostat-shell')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Outer Vacuum Cryostat Shield"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('cryostat-shell');
              }
            }}
          >
            {/* Left Half-Shell */}
            <path
              d={
                cutaway
                  ? 'M 150 86 L 204 86 L 204 316 Q 150 316 150 284 Z'
                  : 'M 224 86 L 320 86 L 320 316 Q 224 316 224 284 Z'
              }
              fill={cutaway ? 'rgba(163,172,183,0.12)' : 'rgba(163,172,183,0.28)'}
              stroke={isSelected('cryostat-shell') ? accentHighlight : '#94a3b8'}
              strokeWidth={isSelected('cryostat-shell') ? 3 : 1.6}
            />
            {/* Right Half-Shell */}
            <path
              d={
                cutaway
                  ? 'M 436 86 L 490 86 L 490 284 Q 490 316 436 316 Z'
                  : 'M 320 86 L 416 86 L 416 284 Q 416 316 320 316 Z'
              }
              fill={cutaway ? 'rgba(163,172,183,0.12)' : 'rgba(163,172,183,0.28)'}
              stroke={isSelected('cryostat-shell') ? accentHighlight : '#94a3b8'}
              strokeWidth={isSelected('cryostat-shell') ? 3 : 1.6}
            />
            <text
              x={cutaway ? 136 : 210}
              y="108"
              textAnchor="end"
              fill={isSelected('cryostat-shell') ? accentHighlight : '#cbd5e1'}
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              CRYOSTAT
            </text>
          </g>

          {/* Multi-Stage Gold Dilution Plates (always visible in cutaway, dashed outline when sealed) */}
          <g
            opacity={cutaway ? 1 : 0.35}
            onClick={() => onSelectComponent('cooling-stages')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Multi-Stage Dilution Plates"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('cooling-stages');
              }
            }}
          >
            {[
              { y: 118, w: 156, label: '50 K' },
              { y: 162, w: 132, label: '4 K' },
              { y: 206, w: 108, label: '800 mK' },
              { y: 248, w: 86, label: '15 mK' },
            ].map((stage) => (
              <g key={stage.label}>
                <rect
                  x={320 - stage.w / 2}
                  y={stage.y}
                  width={stage.w}
                  height="10"
                  rx="3"
                  fill={isSelected('cooling-stages') ? accentHighlight : '#d4a84b'}
                  stroke={isSelected('cooling-stages') ? '#ffffff' : '#8a6b2f'}
                  strokeWidth={isSelected('cooling-stages') ? 2 : 1}
                />
                {cutaway && (
                  <g>
                    <line
                      x1={320 + stage.w / 2 + 6}
                      y1={stage.y + 5}
                      x2={428}
                      y2={stage.y + 5}
                      stroke={strokeMain}
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <text
                      x="434"
                      y={stage.y + 9}
                      fill={strokeMain}
                      fontSize="11"
                      fontFamily="ui-monospace, monospace"
                    >
                      {stage.label}
                    </text>
                  </g>
                )}
              </g>
            ))}
            {/* Vertical thermal struts */}
            <line x1="274" y1="74" x2="294" y2="250" stroke="#b8956a" strokeWidth="2.5" />
            <line x1="366" y1="74" x2="346" y2="250" stroke="#b8956a" strokeWidth="2.5" />
            <line x1="320" y1="74" x2="320" y2="250" stroke="#b8956a" strokeWidth="4" />
          </g>

          {/* Superconducting Coaxial Loom */}
          <g
            opacity={cutaway ? 1 : 0.35}
            onClick={() => onSelectComponent('coax-loom')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Superconducting Coaxial Loom"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('coax-loom');
              }
            }}
          >
            <path
              d="M 254 70 C 266 140 286 210 310 288"
              fill="none"
              stroke={isSelected('coax-loom') ? accentHighlight : '#cbd5e1'}
              strokeWidth={isSelected('coax-loom') ? 3.2 : 2}
            />
            <path
              d="M 386 70 C 374 140 354 210 330 288"
              fill="none"
              stroke={isSelected('coax-loom') ? accentHighlight : '#cbd5e1'}
              strokeWidth={isSelected('coax-loom') ? 3.2 : 2}
            />
            {activated &&
              [105, 155, 205, 255].map((py, idx) => (
                <g key={py}>
                  <circle
                    cx={264 + idx * 14}
                    cy={py}
                    r="4.5"
                    fill="#7dd3fc"
                    className={reducedMotion ? '' : 'animate-pulse'}
                  />
                  <circle
                    cx={376 - idx * 14}
                    cy={py}
                    r="4.5"
                    fill="#7dd3fc"
                    className={reducedMotion ? '' : 'animate-pulse'}
                  />
                </g>
              ))}
          </g>

          {/* Logical QPU Die */}
          <g
            opacity={cutaway ? 1 : 0.45}
            onClick={() => onSelectComponent('qpu-core')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Fault-Tolerant Logical QPU Die"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('qpu-core');
              }
            }}
          >
            {activated && (
              <>
                <ellipse
                  cx="320"
                  cy="296"
                  rx="48"
                  ry="14"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  opacity="0.7"
                />
                <ellipse
                  cx="320"
                  cy="296"
                  rx="68"
                  ry="20"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  opacity="0.5"
                />
              </>
            )}
            <rect
              x="294"
              y="286"
              width="52"
              height="18"
              rx="4"
              fill="#c27a4a"
              stroke={isSelected('qpu-core') ? accentHighlight : '#ffffff'}
              strokeWidth={isSelected('qpu-core') ? 3 : 1.2}
            />
            <rect
              x="306"
              y="290"
              width="28"
              height="10"
              rx="2"
              fill={activated ? '#7dd3fc' : '#3b82f6'}
            />
            <text
              x="320"
              y="324"
              textAnchor="middle"
              fill={isSelected('qpu-core') ? accentHighlight : '#93c5fd'}
              fontSize="11"
              fontFamily="ui-monospace, monospace"
            >
              LOGICAL QPU DIE {activated ? '· 1,024 QUBITS ACTIVE' : '· STANDBY'}
            </text>
          </g>
        </g>
      )}

      {/* ===================== EXHIBIT 2: AUTONOMOUS MEDICAL NANOBOTS ===================== */}
      {exhibitId === 'medical-nanobots' && (
        <g>
          <text
            x="28"
            y="38"
            fill={strokeMain}
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY E2 (2042) · AUTONOMOUS MEDICAL NANOBOTS · STAGE {nanobotStage} (
            {nanobotStage === 1
              ? 'NAVIGATION'
              : nanobotStage === 2
                ? 'CELLULAR REPAIR'
                : 'TISSUE RESTORED'}
            )
          </text>

          {/* Bio-Containment Chamber Outline */}
          <rect
            x="64"
            y="66"
            width="512"
            height="258"
            rx="16"
            fill={cutaway ? 'rgba(45,212,191,0.03)' : 'rgba(148,210,225,0.08)'}
            stroke={cutaway ? '#2dd4bf' : strokeMuted}
            strokeWidth={cutaway ? 1.2 : 2}
            strokeDasharray={cutaway ? '6 4' : 'none'}
          />

          {/* Blood Vessel Cross-Section & Lesion Zone */}
          <g
            onClick={() => onSelectComponent('vessel-tissue')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Endothelial Vessel and Lesion Zone"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('vessel-tissue');
              }
            }}
          >
            {/* Upper & Lower Vascular Walls */}
            <rect
              x="96"
              y="108"
              width="448"
              height="172"
              rx="10"
              fill="rgba(122, 34, 56, 0.28)"
              stroke={isSelected('vessel-tissue') ? accentHighlight : '#9f344f'}
              strokeWidth={isSelected('vessel-tissue') ? 3.5 : 2}
            />
            <line x1="96" y1="126" x2="544" y2="126" stroke="#b84a64" strokeWidth="2.5" />
            <line x1="96" y1="262" x2="544" y2="262" stroke="#b84a64" strokeWidth="2.5" />

            {/* Damaged -> Repairing -> Restored Endothelial Tissue Zone */}
            <ellipse
              cx="320"
              cy="256"
              rx="74"
              ry="16"
              fill={
                nanobotStage === 1
                  ? 'rgba(244,63,94,0.68)'
                  : nanobotStage === 2
                    ? 'rgba(45,212,191,0.65)'
                    : 'rgba(166,69,93,0.55)'
              }
              stroke={
                isSelected('vessel-tissue')
                  ? accentHighlight
                  : nanobotStage === 1
                    ? '#fb7185'
                    : nanobotStage === 2
                      ? '#5eead4'
                      : '#f9a8d4'
              }
              strokeWidth="2.2"
              className={nanobotStage !== 3 && !reducedMotion ? 'animate-pulse' : ''}
            />
            <text
              x="320"
              y="302"
              textAnchor="middle"
              fill={
                nanobotStage === 1
                  ? '#fda4af'
                  : nanobotStage === 2
                    ? '#5eead4'
                    : '#86efac'
              }
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              {nanobotStage === 1
                ? 'INFLAMED ENDOTHELIAL LESION (42% INTEGRITY)'
                : nanobotStage === 2
                  ? 'TARGETED HYDROGEL REPAIR ACTIVE (76%)'
                  : 'ENDOTHELIAL TISSUE RESTORED (100% HEALTHY)'}
            </text>
          </g>

          {/* Gently Flowing Red Blood Cells */}
          {[
            [144, 152],
            [218, 212],
            [290, 146],
            [396, 158],
            [474, 214],
            [506, 156],
          ].map(([rx, ry], idx) => (
            <g key={`rbc-${idx}`}>
              <ellipse cx={rx} cy={ry} rx="16" ry="9" fill="#c92a42" opacity="0.82" />
              <ellipse cx={rx} cy={ry} rx="7" ry="3.5" fill="#7f1526" />
            </g>
          ))}

          {/* Stage 2 Repair Pulses */}
          {nanobotStage === 2 && (
            <g>
              <ellipse
                cx="320"
                cy="244"
                rx="64"
                ry="18"
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                strokeDasharray="5 4"
                className={reducedMotion ? '' : 'animate-pulse'}
              />
              <ellipse
                cx="320"
                cy="240"
                rx="92"
                ry="26"
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="1.2"
                opacity="0.65"
              />
            </g>
          )}

          {/* Autonomous Medical Nanobots */}
          {(nanobotStage === 2
            ? [
                { x: 266, y: 214, rot: 26 },
                { x: 304, y: 204, rot: 14 },
                { x: 342, y: 204, rot: -14 },
                { x: 376, y: 214, rot: -26 },
              ]
            : [
                { x: 162, y: 184, rot: 0 },
                { x: 268, y: 176, rot: 0 },
                { x: 368, y: 196, rot: 0 },
                { x: 462, y: 178, rot: 0 },
              ]
          ).map((bot, idx) => (
            <g
              key={`svg-bot-${idx}`}
              transform={`translate(${bot.x}, ${bot.y}) rotate(${bot.rot})`}
            >
              {/* Helical Micro-Propeller */}
              <path
                d="M -34 0 Q -29 -6 -24 0 Q -19 6 -14 0"
                fill="none"
                stroke={isSelected('micro-propulsion') ? accentHighlight : '#cbd5e1'}
                strokeWidth={isSelected('micro-propulsion') ? 3 : 2}
                className="cursor-pointer"
                onClick={() => onSelectComponent('micro-propulsion')}
              />
              {/* Metallic Capsule & Repair Payload Ring */}
              <rect
                x="-14"
                y="-8"
                width="26"
                height="16"
                rx="8"
                fill="#cbd5e1"
                stroke={isSelected('repair-payload') ? accentHighlight : '#334155'}
                strokeWidth={isSelected('repair-payload') ? 2.8 : 1.2}
                className="cursor-pointer"
                onClick={() => onSelectComponent('repair-payload')}
              />
              <rect
                x="-3"
                y="-9"
                width="6"
                height="18"
                rx="2"
                fill={nanobotStage === 3 ? '#475569' : '#2dd4bf'}
                className="cursor-pointer"
                onClick={() => onSelectComponent('repair-payload')}
              />
              {/* Front Optical Biosensor */}
              <circle
                cx="14"
                cy="0"
                r="5"
                fill={nanobotStage === 3 ? '#334155' : '#38bdf8'}
                stroke={isSelected('biosensor-array') ? accentHighlight : '#e0f2fe'}
                strokeWidth={isSelected('biosensor-array') ? 2.4 : 1}
                className="cursor-pointer"
                onClick={() => onSelectComponent('biosensor-array')}
              />
            </g>
          ))}

          {/* Legend Callouts */}
          <text
            x="98"
            y="92"
            fill="#7dd3fc"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            BIOSENSOR + HELICAL PROPULSION + REPAIR PAYLOAD (CLICK PARTS TO INSPECT)
          </text>
        </g>
      )}

      {/* ===================== EXHIBIT 3: FUSION REACTOR ===================== */}
      {exhibitId === 'fusion-reactor' && (
        <g>
          <text
            x="28"
            y="38"
            fill={strokeMain}
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY E4 (2044) · COMPACT HTS FUSION TOKAMAK · {activated ? 'H-MODE BURN' : 'STANDBY'}
          </text>

          {/* Pedestal Base */}
          <rect x="235" y="316" width="170" height="22" rx="4" fill="#262c37" stroke={strokeMuted} />

          {/* REBCO D-Shaped Toroidal Coils & Central Solenoid */}
          <g
            onClick={() => onSelectComponent('rebco-coils')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select REBCO Toroidal Field Magnets"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('rebco-coils');
              }
            }}
          >
            {/* Left & Right D-Coil Profiles */}
            <path
              d="M 278 92 L 278 292 C 138 292 138 92 278 92 Z"
              fill="none"
              stroke={isSelected('rebco-coils') ? accentHighlight : '#b87333'}
              strokeWidth={isSelected('rebco-coils') ? 10 : 8}
            />
            <path
              d="M 362 92 L 362 292 C 502 292 502 92 362 92 Z"
              fill="none"
              stroke={isSelected('rebco-coils') ? accentHighlight : '#b87333'}
              strokeWidth={isSelected('rebco-coils') ? 10 : 8}
            />
            {/* Central Solenoid Column */}
            <rect
              x="298"
              y="88"
              width="44"
              height="208"
              rx="6"
              fill="#a8743f"
              stroke={isSelected('rebco-coils') ? accentHighlight : '#f5d0a9'}
              strokeWidth={isSelected('rebco-coils') ? 3 : 1}
            />
            <text
              x="320"
              y="76"
              textAnchor="middle"
              fill={isSelected('rebco-coils') ? accentHighlight : '#e0a972'}
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              12.4 T REBCO HTS COILS
            </text>
          </g>

          {/* Lithium Breeding Blanket / Vacuum Vessel */}
          <g
            onClick={() => onSelectComponent('breeding-blanket')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Lithium Tritium-Breeding Blanket"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('breeding-blanket');
              }
            }}
          >
            <ellipse
              cx="228"
              cy="192"
              rx="48"
              ry="74"
              fill={cutaway ? 'rgba(154,143,180,0.22)' : 'rgba(106,114,126,0.58)'}
              stroke={isSelected('breeding-blanket') ? accentHighlight : '#9a8fb4'}
              strokeWidth={isSelected('breeding-blanket') ? 5 : 4}
            />
            <ellipse
              cx="412"
              cy="192"
              rx="48"
              ry="74"
              fill={cutaway ? 'rgba(154,143,180,0.22)' : 'rgba(106,114,126,0.58)'}
              stroke={isSelected('breeding-blanket') ? accentHighlight : '#9a8fb4'}
              strokeWidth={isSelected('breeding-blanket') ? 5 : 4}
            />
            <text
              x="128"
              y="196"
              textAnchor="end"
              fill={isSelected('breeding-blanket') ? accentHighlight : '#c4b5fd'}
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              LITHIUM BLANKET
            </text>
          </g>

          {/* Helical D-T Plasma Core */}
          <g
            opacity={cutaway ? 1 : 0.45}
            onClick={() => onSelectComponent('plasma-core')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Helical D-T Plasma Torus"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('plasma-core');
              }
            }}
          >
            <ellipse
              cx="228"
              cy="192"
              rx="30"
              ry="50"
              fill={activated ? 'rgba(249,115,22,0.55)' : 'rgba(99,102,241,0.3)'}
              stroke={
                isSelected('plasma-core')
                  ? accentHighlight
                  : activated
                    ? '#fdba74'
                    : '#818cf8'
              }
              strokeWidth={isSelected('plasma-core') ? 3.5 : 2}
              className={activated && !reducedMotion ? 'animate-pulse' : ''}
            />
            <ellipse
              cx="412"
              cy="192"
              rx="30"
              ry="50"
              fill={activated ? 'rgba(249,115,22,0.55)' : 'rgba(99,102,241,0.3)'}
              stroke={
                isSelected('plasma-core')
                  ? accentHighlight
                  : activated
                    ? '#fdba74'
                    : '#818cf8'
              }
              strokeWidth={isSelected('plasma-core') ? 3.5 : 2}
              className={activated && !reducedMotion ? 'animate-pulse' : ''}
            />
            {/* Connecting toroidal magnetic flux lines */}
            <path
              d="M 228 162 Q 320 144 412 162 M 228 192 Q 320 180 412 192 M 228 222 Q 320 212 412 222"
              fill="none"
              stroke={activated ? '#f472b6' : '#818cf8'}
              strokeWidth={activated ? 2.2 : 1.2}
              strokeDasharray="6 4"
            />
            <text
              x="512"
              y="196"
              fill={isSelected('plasma-core') ? accentHighlight : '#fdba74'}
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              {activated ? '152M °C PLASMA' : 'STANDBY PLASMA'}
            </text>
          </g>

          {/* Armored Magnetic Diverter Ring */}
          <g
            onClick={() => onSelectComponent('diverter-ring')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Armored Magnetic Diverter Ring"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('diverter-ring');
              }
            }}
          >
            <path
              d="M 204 252 L 228 272 L 252 252"
              fill="none"
              stroke={
                isSelected('diverter-ring')
                  ? accentHighlight
                  : activated
                    ? '#fb923c'
                    : '#94a3b8'
              }
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 388 252 L 412 272 L 436 252"
              fill="none"
              stroke={
                isSelected('diverter-ring')
                  ? accentHighlight
                  : activated
                    ? '#fb923c'
                    : '#94a3b8'
              }
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="320"
              y="354"
              textAnchor="middle"
              fill={isSelected('diverter-ring') ? accentHighlight : '#cbd5e1'}
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              TUNGSTEN DIVERTER EXHAUST · 14 MW/m²
            </text>
          </g>
        </g>
      )}

      {/* ===================== EXHIBIT 3: DYSON SWARM ===================== */}
      {exhibitId === 'dyson-swarm' && (
        <g>
          <text
            x="28"
            y="38"
            fill={strokeMain}
            fontSize="11"
            fontFamily="ui-monospace, monospace"
            letterSpacing="2"
          >
            BAY E3 (2046) · ORBITAL DYSON SWARM · {cutaway ? 'EXPLODED ORBITS' : 'NOMINAL SCALE'}
          </text>

          {/* 3 Inclined Keplerian Orbital Shells */}
          {DYSON_SHELLS.map((shell, idx) => {
            const rx = 85 + idx * 46 + (cutaway ? (idx + 1) * 14 : 0);
            const ry = 36 + idx * 18 + (cutaway ? (idx + 1) * 7 : 0);
            const rot = shell.inclination * (180 / Math.PI) * 0.9;
            return (
              <g key={shell.id} transform={`rotate(${rot} 290 198)`}>
                <ellipse
                  cx="290"
                  cy="198"
                  rx={rx}
                  ry={ry}
                  fill={cutaway ? 'rgba(56,189,248,0.06)' : 'none'}
                  stroke="#38bdf8"
                  strokeWidth={cutaway ? 1.6 : 1}
                  strokeDasharray={cutaway ? 'none' : '4 4'}
                  opacity={cutaway ? 0.75 : 0.45}
                />
                {cutaway && (
                  <text
                    x={290 + rx + 8}
                    y="202"
                    fill="#7dd3fc"
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                  >
                    SHELL {shell.id} ({shell.au.toFixed(1)} AU)
                  </text>
                )}
              </g>
            );
          })}

          {/* Photospheric Star Core */}
          <g
            onClick={() => onSelectComponent('solar-core')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Select Photospheric Star Model"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('solar-core');
              }
            }}
          >
            <circle
              cx="290"
              cy="198"
              r={activated ? 46 : 40}
              fill="rgba(245,158,11,0.22)"
            />
            <circle
              cx="290"
              cy="198"
              r="30"
              fill="#f59e0b"
              stroke={isSelected('solar-core') ? accentHighlight : '#fef3c7'}
              strokeWidth={isSelected('solar-core') ? 3.5 : 1.5}
            />
          </g>

          {/* Orbital Power Relay & Thermal Radiators (Right Side) */}
          <g transform="translate(532, 198)">
            {/* Thermal Radiator Wings */}
            <g
              onClick={() => onSelectComponent('thermal-radiators')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="Select Infrared Thermal Radiator Wings"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectComponent('thermal-radiators');
                }
              }}
            >
              <rect
                x="-12"
                y="-54"
                width="24"
                height="34"
                rx="3"
                fill={activated ? '#ea580c' : '#3a3438'}
                stroke={isSelected('thermal-radiators') ? accentHighlight : '#fb923c'}
                strokeWidth={isSelected('thermal-radiators') ? 3 : 1.2}
              />
              <rect
                x="-12"
                y="20"
                width="24"
                height="34"
                rx="3"
                fill={activated ? '#ea580c' : '#3a3438'}
                stroke={isSelected('thermal-radiators') ? accentHighlight : '#fb923c'}
                strokeWidth={isSelected('thermal-radiators') ? 3 : 1.2}
              />
              <text
                x="0"
                y="72"
                textAnchor="middle"
                fill={isSelected('thermal-radiators') ? accentHighlight : '#fdba74'}
                fontSize="9"
                fontFamily="ui-monospace, monospace"
              >
                RADIATORS
              </text>
            </g>

            {/* Relay Core */}
            <g
              onClick={() => onSelectComponent('orbital-relay')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="Select Coherent Power Relay Station"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectComponent('orbital-relay');
                }
              }}
            >
              <rect
                x="-16"
                y="-16"
                width="32"
                height="32"
                rx="6"
                fill="#cbd5e1"
                stroke={isSelected('orbital-relay') ? accentHighlight : '#38bdf8'}
                strokeWidth={isSelected('orbital-relay') ? 3.5 : 1.8}
              />
              <circle cx="-14" cy="0" r="6" fill="#38bdf8" />
              <text
                x="0"
                y="-64"
                textAnchor="middle"
                fill={isSelected('orbital-relay') ? accentHighlight : '#7dd3fc'}
                fontSize="10"
                fontFamily="ui-monospace, monospace"
              >
                ORBITAL RELAY
              </text>
            </g>
          </g>

          {/* Interactive Collector Satellites + Power Beams */}
          {DYSON_SATELLITES.map((sat) => {
            const shell = DYSON_SHELLS[sat.shellIndex];
            const rx = 85 + sat.shellIndex * 46 + (cutaway ? (sat.shellIndex + 1) * 14 : 0);
            const ry = 36 + sat.shellIndex * 18 + (cutaway ? (sat.shellIndex + 1) * 7 : 0);
            const radRot = shell.inclination * 0.9;
            const localX = Math.cos(sat.phase) * rx;
            const localY = Math.sin(sat.phase) * ry;
            const cx = 290 + localX * Math.cos(radRot) - localY * Math.sin(radRot);
            const cy = 198 + localX * Math.sin(radRot) + localY * Math.cos(radRot);

            const isLocked = selectedSatelliteIndex === sat.index;
            const showBeam = isLocked || (activated && sat.index % 2 === 0);

            return (
              <g key={sat.code}>
                {showBeam && (
                  <line
                    x1={cx}
                    y1={cy}
                    x2="516"
                    y2="198"
                    stroke={isLocked ? '#38bdf8' : '#5eead4'}
                    strokeWidth={isLocked ? 2.6 : 1.1}
                    opacity={isLocked ? 0.95 : 0.45}
                  />
                )}
                <polygon
                  points={`${cx},${cy - 7} ${cx + 6},${cy - 3.5} ${cx + 6},${cy + 3.5} ${cx},${cy + 7} ${cx - 6},${cy + 3.5} ${cx - 6},${cy - 3.5}`}
                  fill={isLocked ? '#38bdf8' : '#1e293b'}
                  stroke={
                    isLocked || isSelected('collector-array')
                      ? accentHighlight
                      : '#d4a84b'
                  }
                  strokeWidth={isLocked ? 2.4 : 1.4}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Lock beam on ${sat.code}, Shell ${sat.shellId}`}
                  onClick={() => {
                    onSelectSatellite(sat.index);
                    onSelectComponent('collector-array');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSatellite(sat.index);
                      onSelectComponent('collector-array');
                    }
                  }}
                />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
