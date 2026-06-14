import React, { useState, useMemo, useEffect, useRef } from 'react';
import { STADIUMS_DATA } from '../data';
import { ZoomIn, ZoomOut } from 'lucide-react';

function projectMercator(lat: number, lon: number, zoom: number) {
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const scale = 256 * Math.pow(2, zoom);
  return {
    x: ((lon + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale,
  };
}

// Default map view (reset target for right-click / unzoom)
const DEFAULT_CENTER = { lat: 34.0, lon: -97.0 };
const DEFAULT_ZOOM = 4;
// Zoom level applied when a marker is clicked
const CLICK_ZOOM_LEVEL = 9;

// ─── ALL 5 KEY FINDINGS ───────────────────────────────────────────────────────
// Every stadium in this map gets a red blinking halo + rich bold tooltip
const MAJOR_FINDINGS: Record<string, {
  findingNumber: number;
  label: string;
  rows: { label: string; value: string; color?: string }[];
  finding: string;
  findingColor?: string;
}> = {
  MetLife_NYNJ: {
    findingNumber: 1,
    label: 'New York New Jersey Stadium',
    rows: [
      { label: 'Peak WBGT (Turf)', value: '36.4°C' },
      { label: 'Peak WBGT (Concrete)', value: '39.1°C' },
      { label: 'Period', value: 'Moderate Construction' },
      { label: 'Extreme Risk Days', value: '10 days (tied highest)' },
      { label: 'Status', value: 'Highest Peak WBGT Recorded' },
    ],
    finding:
      'New York Jersey Stadium holds the HIGHEST peak WBGT value of 36.4°C on turf and 39.1°C on concrete surface during the moderate construction period.',
  },
  Gillette_Boston: {
    findingNumber: 2,
    label: 'Boston Stadium (Gillette Stadium)',
    rows: [
      { label: 'High-Risk Threshold', value: 'NOT crossed — under 20.8°C', color: '#22c55e' },
    ],
    finding:
      'Boston Stadium is the ONLY stadium which did NOT cross high-risk limits under 20.8°C.',
    findingColor: '#86efac',
  },
  HardRock_Miami: {
    findingNumber: 3,
    label: 'Hard Rock Stadium — Miami',
    rows: [
      { label: 'Working Days Exceeding WBGT', value: '100%' },
      { label: 'Risk Level', value: 'Every single working day exceeded limits' },
    ],
    finding:
      'Hard Rock Stadium had 100% of working days exceeding WBGT thresholds — the ONLY venue with no safe working day on record.',
  },
  Mansfield_TX: {
    findingNumber: 4,
    label: 'Texas Health Mansfield Stadium',
    rows: [
      { label: 'Construction Duration', value: '170+ working days' },
      { label: 'Status', value: 'Highest construction day count' },
    ],
    finding:
      'Texas Mansfield Stadium showed the HIGHEST number of working days with 170+ days of construction exposure — the longest active construction window of all venues.',
  },
  BCPlace_Vancouver: {
    findingNumber: 5,
    label: 'BC Place Vancouver',
    rows: [
      { label: 'Extreme Risk Days', value: '10 days (tied highest)' },
      { label: 'Shared With', value: 'New York Jersey Stadium' },
      { label: 'Status', value: 'Tied for Highest Extreme Risk Days' },
    ],
    finding:
      'BC Place Vancouver shares the HIGHEST number of extreme risk days with New York Jersey Stadium — both venues recorded 10 days with extreme risk events.',
  },
};

// All 5 findings are represented above — MetLife_NYNJ, Gillette_Boston, HardRock_Miami, Mansfield_TX, BCPlace_Vancouver.

export default function FindingsMap() {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const mapRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 450 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width || 800,
          height: entry.contentRect.height || 450,
        });
      }
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = { x: e.clientX, y: e.clientY };
    const scale = 256 * Math.pow(2, zoom);
    const dLon = -(dx / scale) * 360;
    const dLat = (dy / scale) * 180;
    setCenter((prev) => ({
      lat: Math.max(-75, Math.min(75, prev.lat + dLat)),
      lon: Math.max(-180, Math.min(180, prev.lon + dLon)),
    }));
  };

  const handleMouseUp = () => setIsDragging(false);

  // Click a marker to zoom in and center the map on that stadium
  const handleMarkerClick = (lat: number, lon: number) => {
    setCenter({ lat, lon });
    setZoom(CLICK_ZOOM_LEVEL);
  };

  // Right-click anywhere on the map to zoom back out / reset the view
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setCenter(DEFAULT_CENTER);
    setZoom(DEFAULT_ZOOM);
  };

  const centerMercator = useMemo(() => projectMercator(center.lat, center.lon, zoom), [center, zoom]);

  const tiles = useMemo(() => {
    const leftPixel = centerMercator.x - dimensions.width / 2;
    const topPixel = centerMercator.y - dimensions.height / 2;
    const tileMinX = Math.floor(leftPixel / 256);
    const tileMaxX = Math.floor((leftPixel + dimensions.width) / 256);
    const tileMinY = Math.floor(topPixel / 256);
    const tileMaxY = Math.floor((topPixel + dimensions.height) / 256);
    const maxTilesCount = Math.pow(2, zoom);
    const tileList: { key: string; x: number; y: number; src: string; left: number; top: number }[] = [];
    for (let tx = tileMinX; tx <= tileMaxX; tx++) {
      for (let ty = tileMinY; ty <= tileMaxY; ty++) {
        if (ty < 0 || ty >= maxTilesCount) continue;
        const wrappedX = ((tx % maxTilesCount) + maxTilesCount) % maxTilesCount;
        tileList.push({
          key: `${zoom}-${tx}-${ty}`,
          x: tx,
          y: ty,
          src: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          left: tx * 256 - leftPixel,
          top: ty * 256 - topPixel,
        });
      }
    }
    return tileList;
  }, [centerMercator, zoom, dimensions]);

  const projectedStadiums = useMemo(() => {
    const leftPixel = centerMercator.x - dimensions.width / 2;
    const topPixel = centerMercator.y - dimensions.height / 2;
    return STADIUMS_DATA.map((st) => {
      const pos = projectMercator(st.lat, st.lon, zoom);
      return {
        stadium: st,
        left: pos.x - leftPixel,
        top: pos.y - topPixel,
      };
    });
  }, [centerMercator, zoom, dimensions]);

  const hoveredEntry = useMemo(
    () => projectedStadiums.find((p) => p.stadium.key === hoveredKey) || null,
    [projectedStadiums, hoveredKey]
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Key Findings Summary Bar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-red-50 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block animate-pulse" />
        <span className="text-xs font-bold text-red-700 uppercase tracking-wide">
          5 Major Heat Risk Findings — hover red markers for full details
        </span>
      </div>

      <div
        ref={mapRef}
        className="w-full h-[60vh] md:h-[70vh] min-h-[420px] bg-sky-50 relative overflow-hidden select-none cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onContextMenu={handleContextMenu}
      >
        {/* Map Tiles */}
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.src}
            alt=""
            className="absolute pointer-events-none"
            style={{ left: tile.left, top: tile.top, width: 256, height: 256 }}
            onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
          />
        ))}

        {/* Stadium Markers */}
        {projectedStadiums.map(({ stadium: st, left, top }) => {
          if (left < -30 || left > dimensions.width + 30 || top < -30 || top > dimensions.height + 30) return null;
          const isMajor = !!MAJOR_FINDINGS[st.key];
          const finding = MAJOR_FINDINGS[st.key];

          return (
            <button
              key={st.key}
              type="button"
              className="absolute focus:outline-hidden z-20"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: isMajor ? '22px' : '14px',
                height: isMajor ? '22px' : '14px',
                marginLeft: isMajor ? '-11px' : '-7px',
                marginTop: isMajor ? '-11px' : '-7px',
              }}
              onClick={() => handleMarkerClick(st.lat, st.lon)}
              onContextMenu={handleContextMenu}
              onMouseEnter={() => setHoveredKey(st.key)}
              onMouseLeave={() => setHoveredKey(null)}
            >
              {isMajor && (
                <>
                  {/* Outer blinking halo — large */}
                  <span
                    className="absolute rounded-full animate-ping"
                    style={{
                      inset: '-6px',
                      backgroundColor: 'rgba(220,38,38,0.35)',
                      animationDuration: '1.2s',
                    }}
                  />
                  {/* Middle blinking halo */}
                  <span
                    className="absolute rounded-full animate-ping"
                    style={{
                      inset: '-2px',
                      backgroundColor: 'rgba(220,38,38,0.5)',
                      animationDuration: '1.2s',
                      animationDelay: '0.3s',
                    }}
                  />
                  {/* Finding number badge */}
                  <span
                    className="absolute z-30 flex items-center justify-center rounded-full text-white font-bold"
                    style={{
                      inset: 0,
                      fontSize: '9px',
                      backgroundColor: '#dc2626',
                      border: '2px solid white',
                      boxShadow: '0 0 0 1px #dc2626',
                    }}
                  >
                    {finding.findingNumber}
                  </span>
                </>
              )}
              {!isMajor && (
                <>
                  {/* Blinking halo for regular stadium markers */}
                  <span
                    className="absolute rounded-full animate-ping"
                    style={{
                      inset: '-4px',
                      backgroundColor: 'rgba(30,64,175,0.35)',
                      animationDuration: '1.8s',
                    }}
                  />
                  <span className="absolute inset-0 rounded-full bg-blue-800 ring-2 ring-white/80 shadow-md animate-pulse" />
                </>
              )}
            </button>
          );
        })}

        {/* Zoom Buttons */}
        <div className="absolute top-4 right-4 z-40 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg p-1 flex flex-col gap-1 shadow-sm">
          <button
            onClick={() => setZoom((z) => Math.min(12, z + 1))}
            className="p-1 px-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-md transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(3, z - 1))}
            className="p-1 px-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-md border-t border-slate-100 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Instructions */}
        <div className="absolute bottom-3 left-3 z-30 bg-white/95 backdrop-blur-xs border border-slate-200 rounded px-2.5 py-1.5 text-[10px] text-slate-600 shadow-xs pointer-events-none max-w-sm">
          Drag to pan · Scroll/buttons to zoom · Hover markers for details
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded px-1.5 py-0.5">
              🔍 Click a marker to zoom in
            </span>
            <span className="font-bold text-red-700 bg-red-50 border border-red-200 rounded px-1.5 py-0.5">
              ↩️ Right-click to zoom out / reset
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-3 right-3 z-30 bg-white/90 backdrop-blur-xs border border-slate-200 rounded px-2.5 py-1.5 text-[10px] text-slate-600 shadow-xs pointer-events-none flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-800 ring-2 ring-white shadow-sm animate-pulse" /> Stadium
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-600 ring-2 ring-white shadow-sm animate-pulse" /> Major Finding
          </span>
        </div>

        {/* ─── TOOLTIP ─────────────────────────────────────────────────────── */}
        {hoveredEntry && (() => {
          const major = MAJOR_FINDINGS[hoveredEntry.stadium.key];
          // Smart tooltip positioning — flip left if near right edge
          const flipLeft = hoveredEntry.left > dimensions.width - 310;
          const tooltipLeft = flipLeft
            ? `${hoveredEntry.left - 285}px`
            : `${hoveredEntry.left + 16}px`;
          const tooltipTop = `${Math.max(8, hoveredEntry.top - 20)}px`;

          return (
            <div
              className="absolute z-50 pointer-events-none"
              style={{
                left: tooltipLeft,
                top: tooltipTop,
                width: '280px',
              }}
            >
              {major ? (
                <div
                  style={{
                    background: '#0f172a',
                    border: '1px solid #dc2626',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    boxShadow: '0 0 0 3px rgba(220,38,38,0.15)',
                  }}
                >
                  {/* Header */}
                  <div style={{ borderBottom: '1px solid #1e293b', paddingBottom: '8px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', lineHeight: 1.3 }}>
                        {major.label}
                      </span>
                      <span style={{
                        flexShrink: 0,
                        background: '#dc2626',
                        color: 'white',
                        fontSize: '9px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        letterSpacing: '0.05em',
                      }}>
                        FINDING #{major.findingNumber}
                      </span>
                    </div>
                  </div>

                  {/* Data Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                    {major.rows.map((row) => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', flexShrink: 0 }}>{row.label}</span>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: row.color || '#fbbf24', textAlign: 'right' }}>
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Bold Finding Summary */}
                  <div style={{
                    borderTop: '1px solid #1e293b',
                    paddingTop: '8px',
                    marginBottom: '10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: major.findingColor || '#fca5a5',
                    lineHeight: 1.5,
                  }}>
                    {major.finding}
                  </div>

                  {/* Common Stats — Peak WBGT / Avg WBGT / Extreme Risk Days */}
                  <div style={{ borderTop: '1px solid #1e293b', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>Peak WBGT</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#fbbf24' }}>
                        {hoveredEntry.stadium.maxWBGT?.toFixed(1)}°C
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>Avg WBGT</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#93c5fd' }}>
                        {hoveredEntry.stadium.avgWBGT?.toFixed(1)}°C
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>Extreme Risk Days</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#fca5a5' }}>
                        {Math.round((hoveredEntry.stadium.extremeRiskHours || 0) / 24)} days
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{
                  background: '#1e293b',
                  border: '1px solid #1d4ed8',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  boxShadow: '0 0 0 3px rgba(29,78,216,0.15)',
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px', borderBottom: '1px solid #334155', paddingBottom: '6px' }}>
                    {hoveredEntry.stadium.name}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Peak WBGT</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#fbbf24' }}>
                        {hoveredEntry.stadium.maxWBGT?.toFixed(1)}°C
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Avg WBGT</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#93c5fd' }}>
                        {hoveredEntry.stadium.avgWBGT?.toFixed(1)}°C
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Extreme Risk Days</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#fca5a5' }}>
                        {Math.round((hoveredEntry.stadium.extremeRiskHours || 0) / 24)} days
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* ─── FINDINGS LEGEND BELOW MAP ──────────────────────────────────────── */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-2">
        {Object.entries(MAJOR_FINDINGS).map(([, f]) => (
          <div key={f.findingNumber} className="flex items-start gap-2.5 text-xs text-slate-700">
            <span className="mt-0.5 w-5 h-5 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
              {f.findingNumber}
            </span>
            <span>
              <span className="font-bold text-slate-900">{f.label}: </span>
              {f.finding}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
