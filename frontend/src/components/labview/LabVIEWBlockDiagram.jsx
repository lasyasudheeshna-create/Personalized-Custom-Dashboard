import React from 'react';

/**
 * Interactive NI LabVIEW Community Edition G Block Diagram SVG for Demo Room.
 * Renders While Loop, Wait(ms), clickable [TF] Boolean terminals, Case Structures,
 * Flatten To JSON, HTTP Client (OpenHandle/POST.vi/GET.vi/CloseHandle),
 * Unflatten From JSON, Power I32 Indicator, and animated Highlight Execution pulses.
 */
export function LabVIEWBlockDiagram({
  lightOn,
  fanOn,
  acOn,
  totalPowerW,
  viRunning,
  highlightExecution,
  iterationCount,
  onToggleChannel,
}) {
  const channels = [
    { key: 'light', label: 'Light (L1)', y: 120, on: lightOn, field: 'light' },
    { key: 'fan', label: 'Fan (F1)', y: 195, on: fanOn, field: 'fan' },
    { key: 'ac', label: 'AC Unit (AC)', y: 270, on: acOn, field: 'ac' },
  ];

  const anyOn = lightOn || fanOn || acOn;
  const greenWire = (active) => (active ? '#22c55e' : '#166534');
  const pinkWire = '#f472b6';
  const errorWire = '#eab308';
  const blueWire = '#38bdf8';

  const wireMotion = viRunning && highlightExecution;

  return (
    <div className="flex flex-col h-full bg-[#070f22] rounded-xl border border-[#1a2f5e] overflow-hidden">
      {/* Classic LabVIEW Block Diagram Sub-header */}
      <div className="px-3.5 py-2 border-b border-[#162852] bg-[#0a1632] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold tracking-wide text-[11px]">
            Block Diagram
          </span>
          <span className="font-semibold text-slate-200">DemoRoom_Automation.vi</span>
          <span className="text-slate-400 hidden sm:inline">
            • Click any [TF] control terminal to toggle state
          </span>
        </div>
      </div>

      {/* Interactive G Graphical Code Canvas */}
      <div className="flex-1 min-h-0 p-2 sm:p-3 overflow-auto flex items-center justify-center blueprint-grid">
        <svg viewBox="0 0 920 390" className="w-full max-w-5xl max-h-full h-auto drop-shadow-xl">
          <defs>
            <pattern id="lv-bd-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#102042" strokeWidth="0.7" />
            </pattern>
            <marker id="lv-arrow-pink" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M 0 0 L 6 3 L 0 6 Z" fill={pinkWire} />
            </marker>
            <marker id="lv-arrow-err" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M 0 0 L 6 3 L 0 6 Z" fill={errorWire} />
            </marker>
          </defs>

          {/* Outer HTTP Session OpenHandle.vi (Before While Loop) */}
          <g transform="translate(14, 150)">
            <rect
              x="0"
              y="0"
              width="82"
              height="68"
              rx="6"
              fill="#0d1e42"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <rect x="0" y="0" width="82" height="17" rx="6" fill="#0e7490" />
            <text x="41" y="12" textAnchor="middle" fill="#ecfeff" fontSize="8" fontWeight="800">
              HTTP CLIENT
            </text>
            <text x="41" y="34" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">
              OpenHandle
            </text>
            <text x="41" y="48" textAnchor="middle" fill="#94a3b8" fontSize="7.5">
              Session
            </text>
            <text x="41" y="60" textAnchor="middle" fill="#38bdf8" fontSize="7" fontFamily="monospace">
              :8000/api
            </text>
          </g>

          {/* LABVIEW WHILE LOOP STRUCTURE FRAME */}
          <rect
            x="128"
            y="24"
            width="670"
            height="346"
            rx="6"
            fill="url(#lv-bd-grid)"
            stroke="#64748b"
            strokeWidth="4"
          />
          <rect
            x="133"
            y="29"
            width="660"
            height="336"
            rx="4"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
          <text
            x="146"
            y="47"
            fill="#94a3b8"
            fontSize="9.5"
            fontWeight="800"
            letterSpacing="0.8"
          >
            WHILE LOOP  (LabVIEW Community Edition — DemoRoom_Automation.vi)
          </text>

          {/* Client Handle & Error Cluster Tunnel Entering While Loop */}
          <path d="M 96 174 L 130 174" stroke="#38bdf8" strokeWidth="2.5" />
          <path d="M 96 196 L 130 196" stroke={errorWire} strokeWidth="2.2" />
          <rect x="124" y="168" width="12" height="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="124" y="190" width="12" height="12" fill="#0f172a" stroke={errorWire} strokeWidth="1.5" />

          {/* Handle & Error Routing Inside Loop to POST.vi */}
          <path
            id="wire-handle-in"
            d="M 136 174 L 154 174 L 154 84 L 548 84 L 548 164 L 568 164"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
          <path
            id="wire-err-in"
            d="M 136 196 L 146 196 L 146 310 L 548 310 L 548 214 L 568 214"
            fill="none"
            stroke={errorWire}
            strokeWidth="2"
          />

          {/* Loop Iteration Terminal [i] */}
          <g transform="translate(150, 326)">
            <rect x="0" y="0" width="28" height="28" rx="3" fill="#0c1b3a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="14" y="18" textAnchor="middle" fill="#38bdf8" fontSize="14" fontWeight="800" fontFamily="serif" fontStyle="italic">
              i
            </text>
            <text x="36" y="18" fill="#cbd5e1" fontSize="10" fontWeight="700" fontFamily="monospace">
              {iterationCount}
            </text>
          </g>

          {/* Wait (ms) Metronome Timer + 2000 Numeric Constant */}
          <g transform="translate(274, 324)">
            <rect x="0" y="6" width="42" height="20" rx="3" fill="#0c1b3a" stroke={blueWire} strokeWidth="1.5" />
            <text x="21" y="20" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800" fontFamily="monospace">
              2000
            </text>
            <path d="M 42 16 L 62 16" stroke={blueWire} strokeWidth="2.2" />
            <rect x="62" y="2" width="28" height="28" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
            {/* Metronome triangle */}
            <path d="M 70 25 L 76 8 L 82 25 Z" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
            <line x1="76" y1="22" x2="83" y2="11" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="98" y="19" fill="#94a3b8" fontSize="9" fontWeight="700">
              Wait (ms)
            </text>
          </g>

          {/* Loop Condition Stop Terminal */}
          <g transform="translate(706, 324)">
            <rect x="0" y="6" width="20" height="20" rx="3" fill="#052e16" stroke="#22c55e" strokeWidth="1.4" />
            <text x="10" y="19" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="800">
              F
            </text>
            <path d="M 20 16 L 34 16" stroke="#166534" strokeWidth="2.2" />
            <circle cx="48" cy="16" r="13" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
            <rect x="42" y="10" width="12" height="12" rx="1.5" fill="#ef4444" />
            <text x="67" y="19" fill="#fca5a5" fontSize="9" fontWeight="700">
              Stop
            </text>
          </g>

          {/* 3 CHANNELS: Boolean [TF] Terminals -> Case Structures -> Bundle/Flatten JSON */}
          {channels.map((ch) => (
            <g key={ch.key}>
              {/* Clickable LabVIEW Boolean Control Terminal */}
              <g
                transform={`translate(168, ${ch.y - 22})`}
                onClick={() => onToggleChannel(ch.key)}
                className="cursor-pointer group"
              >
                <rect
                  x="0"
                  y="0"
                  width="112"
                  height="44"
                  rx="6"
                  fill={ch.on ? '#052e16' : '#0f1c38'}
                  stroke={ch.on ? '#22c55e' : '#334155'}
                  strokeWidth="2"
                  className="transition-colors group-hover:stroke-cyan-400"
                />
                {/* Classic LabVIEW [TF] terminal badge */}
                <rect
                  x="6"
                  y="11"
                  width="24"
                  height="22"
                  rx="3"
                  fill={ch.on ? '#16a34a' : '#1e293b'}
                  stroke={ch.on ? '#4ade80' : '#475569'}
                  strokeWidth="1.2"
                />
                <text x="18" y="25" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="900">
                  TF
                </text>
                <text x="36" y="20" fill="#f8fafc" fontSize="9.5" fontWeight="700">
                  {ch.label}
                </text>
                <text
                  x="36"
                  y="34"
                  fill={ch.on ? '#4ade80' : '#94a3b8'}
                  fontSize="8.5"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {ch.on ? 'TRUE' : 'FALSE'}
                </text>
                {/* Right terminal nub */}
                <polygon points="112,17 118,22 112,27" fill={greenWire(ch.on)} />
              </g>

              {/* LabVIEW Boolean Green Wire to Case Structure */}
              <path
                id={`wire-bool-${ch.key}`}
                d={`M 286 ${ch.y} L 328 ${ch.y}`}
                fill="none"
                stroke={greenWire(ch.on)}
                strokeWidth="3"
              />
              {wireMotion && ch.on && (
                <circle r="3.5" fill="#86efac">
                  <animateMotion dur="0.9s" repeatCount="indefinite">
                    <mpath href={`#wire-bool-${ch.key}`} />
                  </animateMotion>
                </circle>
              )}

              {/* LabVIEW Case Structure (True / False) */}
              <g transform={`translate(328, ${ch.y - 24})`}>
                <rect
                  x="0"
                  y="0"
                  width="112"
                  height="48"
                  rx="4"
                  fill="#0b1732"
                  stroke={ch.on ? '#22c55e' : '#475569'}
                  strokeWidth="1.8"
                  strokeDasharray={ch.on ? 'none' : '4 2'}
                />
                {/* Case Selector Header */}
                <rect x="20" y="-6" width="72" height="14" rx="2" fill="#0f234b" stroke="#64748b" strokeWidth="1" />
                <text x="56" y="4" textAnchor="middle" fill={ch.on ? '#4ade80' : '#cbd5e1'} fontSize="8" fontWeight="800">
                  {ch.on ? '◀ True ▶' : '◀ False ▶'}
                </text>
                {/* Question mark selector tunnel */}
                <rect x="-5" y="18" width="10" height="12" fill={greenWire(ch.on)} stroke="#020617" />
                <text x="0" y="27" textAnchor="middle" fill="#020617" fontSize="8" fontWeight="900">
                  ?
                </text>
                <text x="56" y="28" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace" fontWeight="700">
                  {`"${ch.field}": ${ch.on ? 'true' : 'false'}`}
                </text>
              </g>

              {/* Pink Wire from Case Structure to Flatten To JSON Cluster */}
              <path
                id={`wire-case-json-${ch.key}`}
                d={`M 440 ${ch.y} L 474 ${ch.y}`}
                fill="none"
                stroke={pinkWire}
                strokeWidth="2.4"
                markerEnd="url(#lv-arrow-pink)"
              />
              {wireMotion && (
                <circle r="3" fill="#f9a8d4">
                  <animateMotion dur="1.1s" repeatCount="indefinite">
                    <mpath href={`#wire-case-json-${ch.key}`} />
                  </animateMotion>
                </circle>
              )}
            </g>
          ))}

          {/* Bundle By Name + Flatten To JSON Node */}
          <g transform="translate(476, 98)">
            <rect x="0" y="0" width="62" height="194" rx="6" fill="#1e1b4b" stroke={pinkWire} strokeWidth="1.8" />
            <rect x="0" y="0" width="62" height="22" rx="6" fill="#831843" />
            <text x="31" y="14" textAnchor="middle" fill="#fce7f3" fontSize="7.5" fontWeight="800">
              JSON
            </text>
            <text x="31" y="88" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontWeight="800">
              Flatten
            </text>
            <text x="31" y="102" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontWeight="800">
              To JSON
            </text>
            <text x="31" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="monospace">
              String
            </text>
          </g>

          {/* Pink JSON String Wire into HTTP Client POST.vi */}
          <path
            id="wire-json-post"
            d="M 538 190 L 568 190"
            fill="none"
            stroke={pinkWire}
            strokeWidth="2.8"
            markerEnd="url(#lv-arrow-pink)"
          />
          {wireMotion && (
            <circle r="3.5" fill="#fbcfe8">
              <animateMotion dur="0.8s" repeatCount="indefinite">
                <mpath href="#wire-json-post" />
              </animateMotion>
            </circle>
          )}

          {/* HTTP Client POST.vi / GET /api/labview/status */}
          <g transform="translate(568, 134)">
            <rect
              x="0"
              y="0"
              width="102"
              height="104"
              rx="6"
              fill="#0c1d42"
              stroke={viRunning ? '#10b981' : '#38bdf8'}
              strokeWidth="2"
            />
            <rect x="0" y="0" width="102" height="20" rx="6" fill="#065f46" />
            <text x="51" y="13" textAnchor="middle" fill="#ecfdf5" fontSize="8" fontWeight="800">
              HTTP CLIENT
            </text>
            <text x="51" y="40" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800">
              POST.vi
            </text>
            <text x="51" y="54" textAnchor="middle" fill="#38bdf8" fontSize="7.2" fontFamily="monospace">
              /api/labview/control
            </text>
            <text x="51" y="68" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">
              GET /api/labview/status
            </text>
            <rect
              x="14"
              y="76"
              width="74"
              height="18"
              rx="4"
              fill={viRunning ? '#064e3b' : '#1e293b'}
              stroke={viRunning ? '#34d399' : '#475569'}
            />
            <text
              x="51"
              y="88"
              textAnchor="middle"
              fill={viRunning ? '#34d399' : '#94a3b8'}
              fontSize="7.5"
              fontWeight="800"
            >
              {viRunning ? 'HTTP 200 SYNC' : 'VI IDLE'}
            </text>
          </g>

          {/* Response Body Pink Wire -> Unflatten From JSON */}
          <path
            id="wire-post-unflatten"
            d="M 670 186 L 696 186"
            fill="none"
            stroke={pinkWire}
            strokeWidth="2.4"
            markerEnd="url(#lv-arrow-pink)"
          />
          {wireMotion && (
            <circle r="3" fill="#fbcfe8">
              <animateMotion dur="0.8s" repeatCount="indefinite">
                <mpath href="#wire-post-unflatten" />
              </animateMotion>
            </circle>
          )}

          {/* Unflatten From JSON Node */}
          <g transform="translate(696, 150)">
            <rect x="0" y="0" width="84" height="72" rx="6" fill="#1e1b4b" stroke={pinkWire} strokeWidth="1.6" />
            <rect x="0" y="0" width="84" height="18" rx="6" fill="#831843" />
            <text x="42" y="12" textAnchor="middle" fill="#fce7f3" fontSize="7" fontWeight="800">
              Unflatten JSON
            </text>
            <text x="42" y="38" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontWeight="700">
              Status Cluster
            </text>
            <text x="42" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace">
              total_power_w
            </text>
          </g>

          {/* Error & Handle Exiting Loop to CloseHandle.vi */}
          <path d="M 670 154 L 824 154" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
          <path
            d="M 670 218 L 684 218 L 684 242 L 824 242"
            fill="none"
            stroke={errorWire}
            strokeWidth="2"
            markerEnd="url(#lv-arrow-err)"
          />
          <rect x="792" y="148" width="12" height="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="792" y="236" width="12" height="12" fill="#0f172a" stroke={errorWire} strokeWidth="1.5" />

          {/* Blue I32 Numeric Power Output Wire & Tunnel */}
          <path id="wire-power-out" d="M 780 186 L 824 186" fill="none" stroke={blueWire} strokeWidth="3" />
          <rect x="792" y="180" width="12" height="12" fill="#0f172a" stroke={blueWire} strokeWidth="1.5" />
          {wireMotion && anyOn && (
            <circle r="3.5" fill="#7dd3fc">
              <animateMotion dur="0.9s" repeatCount="indefinite">
                <mpath href="#wire-power-out" />
              </animateMotion>
            </circle>
          )}

          {/* I32 Numeric Indicator Terminal (Power W) Outside Loop */}
          <g transform="translate(824, 152)">
            <rect
              x="0"
              y="0"
              width="82"
              height="52"
              rx="6"
              fill="#0b1836"
              stroke={anyOn ? '#38bdf8' : '#334155'}
              strokeWidth="2"
            />
            <rect x="6" y="7" width="24" height="14" rx="2" fill="#0284c7" />
            <text x="18" y="17" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">
              I32
            </text>
            <text x="54" y="17" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontWeight="700">
              POWER
            </text>
            <text x="41" y="39" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="800" fontFamily="monospace">
              {totalPowerW} W
            </text>
          </g>

          {/* CloseHandle.vi Outside Loop */}
          <g transform="translate(824, 218)">
            <rect x="0" y="0" width="82" height="52" rx="6" fill="#0d1e42" stroke="#38bdf8" strokeWidth="1.5" />
            <rect x="0" y="0" width="82" height="16" rx="6" fill="#0e7490" />
            <text x="41" y="11" textAnchor="middle" fill="#ecfeff" fontSize="7.5" fontWeight="800">
              HTTP CLIENT
            </text>
            <text x="41" y="34" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="700">
              CloseHandle
            </text>
            <text x="41" y="46" textAnchor="middle" fill="#94a3b8" fontSize="7">
              On Loop Stop
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export default LabVIEWBlockDiagram;
