"use client";

import { useEffect, useRef, useState, useMemo, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { GlobalSnapshot, LanguageBreakdown } from "@/types/analytics";
import type { GlobeConfig } from "./globe-config";
import { transformGlobalSnapshotForGlobe, type GlobePoint } from "@/lib/globe-data-transformer";

interface EnhancedGlobeProps extends GlobalSnapshot {
  config?: GlobeConfig;
}

// Dynamic import for globe.gl to avoid SSR issues
let Globe: any = null;

// Constant arc types - never changes to prevent re-renders
const VISIBLE_ARC_TYPES = ['starFork', 'pointConnections', 'newRepoConnections', 'countryConnections'];

// Helper component for metric rows
function MetricRow({
  label,
  value,
  trend,
}: {
  label: string;
  value: string;
  trend?: number;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-white/70">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-semibold text-sm font-mono">{value}</span>
        {trend !== undefined && trend !== 0 && (
          <span
            className={`text-xs font-mono ${
              trend > 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {trend > 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
    </div>
  );
}

// Mobile Stats Panels Component
function MobileStatsPanels({
  totalRepos,
  activityDelta,
  activityMetrics,
  languageBreakdown,
  timeSeriesData,
  reposByStarRange,
  activeTab,
  onTabChange,
}: GlobalSnapshot & {
  activeTab: 'activity' | 'languages' | 'stars' | 'daily';
  onTabChange: (tab: 'activity' | 'languages' | 'stars' | 'daily') => void;
}) {
  const tabs = [
    { id: 'activity' as const, label: 'Activity', icon: '📊' },
    { id: 'languages' as const, label: 'Languages', icon: '💻' },
    { id: 'stars' as const, label: 'Stars', icon: '⭐' },
    { id: 'daily' as const, label: 'Daily', icon: '📈' },
  ];

  return (
    <div className="w-full bg-black/95 border-t-2 border-white/10">
      {/* Tab Navigation */}
      <div className="flex border-b border-white/10 bg-black">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 px-2 sm:px-3 py-3 text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-white/10 text-white border-b-2 border-cyan-400'
                : 'text-white/60 hover:text-white/80 hover:bg-white/5'
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-lg sm:text-base">{tab.icon}</span>
              <span className="text-[10px] sm:text-xs">{tab.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4 min-h-[300px] max-h-[500px] overflow-y-auto bg-black text-white">
        <AnimatePresence mode="wait">
          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <h3 className="text-sm font-semibold text-white/60 mb-3">ACTIVITY METRICS</h3>
              <MetricRow label="Total Repos" value={totalRepos.toLocaleString()} trend={activityDelta} />
              <MetricRow label="Total Stars" value={activityMetrics.totalStars.toLocaleString()} />
              <MetricRow label="Total Forks" value={activityMetrics.totalForks.toLocaleString()} />
              <MetricRow label="Avg Stars/Repo" value={activityMetrics.avgStars.toString()} />

              {activityMetrics.topStarredRepo && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="text-[9px] font-semibold tracking-wider text-white/50 mb-2">
                    TOP STARRED REPOSITORY
                  </div>
                  <div className="font-bold text-sm text-white mb-1">
                    {activityMetrics.topStarredRepo.name}
                  </div>
                  <div className="text-xs text-white/70 font-mono">
                    {activityMetrics.topStarredRepo.stars.toLocaleString()} ⭐
                  </div>
                </div>
              )}

              {/* Activity Legend */}
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="text-xs font-semibold text-white/60 mb-3">ACTIVITY LEGEND</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(34, 197, 94, 0.6)' }} />
                    <span className="text-xs text-white/80">Pull Requests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(250, 204, 21, 0.8)' }} />
                    <span className="text-xs text-white/80">Trending Repos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(96, 165, 250, 0.6)' }} />
                    <span className="text-xs text-white/80">Active Contributors</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'languages' && (
            <motion.div
              key="languages"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <h3 className="text-sm font-semibold text-white/60 mb-3">TOP LANGUAGES</h3>
              <div className="space-y-3">
                {languageBreakdown.slice(0, 8).map((lang) => (
                  <div key={lang.language} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0 shadow-lg"
                      style={{ backgroundColor: lang.color, boxShadow: `0 0 8px ${lang.color}` }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-medium text-white">{lang.language}</span>
                        <span className="text-white/60">{lang.percentage}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full">
                        <div
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: `${lang.percentage}%`,
                            backgroundColor: lang.color,
                            boxShadow: `0 0 4px ${lang.color}`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'stars' && (
            <motion.div
              key="stars"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <h3 className="text-sm font-semibold text-white/60 mb-3">STAR DISTRIBUTION</h3>
              <div className="space-y-2">
                {reposByStarRange.map((range) => (
                  <div key={range.range} className="flex justify-between items-center text-sm text-white py-2 border-b border-white/5">
                    <span className="text-white/70 font-mono">{range.range}</span>
                    <span className="font-semibold">{range.count}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'daily' && (
            <motion.div
              key="daily"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <h3 className="text-sm font-semibold text-white/60 mb-3">DAILY ACTIVITY (7 DAYS)</h3>
              <div className="flex items-end gap-2 h-32 mb-4">
                {timeSeriesData.map((day, i) => {
                  const maxRepos = Math.max(...timeSeriesData.map((d) => d.repos));
                  const height = maxRepos > 0 ? (day.repos / maxRepos) * 100 : 5;
                  const minHeight = 10;
                  const displayHeight = Math.max(height, minHeight);

                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center">
                      <motion.div
                        className="w-full rounded-sm shadow-lg"
                        initial={{ height: 0 }}
                        animate={{ height: `${displayHeight}%` }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                        style={{
                          background: "linear-gradient(to top, rgb(0, 230, 255), rgb(100, 240, 255))",
                          boxShadow: "0 0 10px rgba(0, 230, 255, 0.4)",
                          minHeight: "12px"
                        }}
                      />
                      <div className="text-[10px] text-white/50 mt-2 font-mono">
                        {new Date(day.date).getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-2 text-xs">
                {timeSeriesData.map((day) => (
                  <div key={day.date} className="flex justify-between items-center text-white/70 py-1 border-b border-white/5">
                    <span className="font-mono">
                      {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex gap-3">
                      <span>{day.repos} repos</span>
                      <span>{day.stars} ⭐</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Performance: Memoize component to prevent unnecessary re-renders
// Only re-renders when props actually change (shallow comparison)
const EnhancedGlobeComponent = memo(function EnhancedGlobe(props: EnhancedGlobeProps) {
  const globeEl = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<GlobePoint | null>(null);
  const [hoveredPanel, setHoveredPanel] = useState<string | null>(null);
  const [mobileActiveTab, setMobileActiveTab] = useState<'activity' | 'languages' | 'stars' | 'daily'>('activity');
  const animationFrameRef = useRef<number | undefined>(undefined);
  const particleAnimationRef = useRef<number | undefined>(undefined);
  const currentTimeRef = useRef<number>(Date.now());

  // Transform data for globe visualization
  // Memoized to prevent unnecessary recalculations and improve performance
  const globeData = useMemo(() => {
    return transformGlobalSnapshotForGlobe(props);
  }, [
    props.totalRepos,
    props.languageBreakdown.length,
    props.timeSeriesData.length,
  ]);

  // Performance: Memoized update function to prevent re-creation on every render
  // Only recreates when globeData or visibleArcTypes change
  const updateGlobeData = useCallback(() => {
    if (!globeEl.current) return;

    const globe = globeEl.current;

    // 1. POINTS LAYER - Commits (last 24h) - glowing cyan/light blue
    globe
      .pointsData(globeData.points)
      .pointLat("lat")
      .pointLng("lng")
      .pointColor(() => "rgba(0, 230, 255, 0.95)") // Glowing cyan
      .pointAltitude(0.005)
      .pointRadius((d: GlobePoint) => d.size * 0.6) // Smaller, more refined
      .pointLabel((d: GlobePoint) => `
        <div style="
          background: rgba(0, 0, 0, 0.95);
          padding: 6px 10px;
          border-radius: 4px;
          color: white;
          font-family: monospace;
          font-size: 11px;
          border: 1px solid rgba(0, 230, 255, 0.3);
          box-shadow: 0 0 10px rgba(0, 230, 255, 0.2);
        ">
          <div style="font-weight: bold; margin-bottom: 3px; color: rgb(0, 230, 255);">${d.language || 'Unknown'}</div>
          <div style="opacity: 0.7">Location: ${d.label}</div>
          ${d.repos ? `<div style="opacity: 0.7">Repos: ${d.repos}</div>` : ''}
        </div>
      `);

    // 2. HEXBIN LAYER - Country strength (very subtle gray extrusion)
    globe
      .hexBinPointsData(globeData.heatmap)
      .hexBinPointLat("lat")
      .hexBinPointLng("lng")
      .hexBinPointWeight("weight")
      .hexBinResolution(4)
      .hexTopColor(() => "rgba(180, 180, 180, 0.15)") // Light gray
      .hexSideColor(() => "rgba(120, 120, 120, 0.1)") // Darker gray sides
      .hexAltitude((d: any) => d.sumWeight * 0.008) // Lower, more subtle
      .hexBinMerge(true)
      .hexTransitionDuration(1000);

    // 3. ARCS LAYER - All arc types permanently visible
    // Combine all arc types into one static dataset - never refreshes
    const allVisibleArcs = [
      ...globeData.arcs.starFork,
      ...globeData.arcs.pointConnections,
      ...globeData.arcs.newRepoConnections,
      ...globeData.arcs.countryConnections,
    ];

    globe
      .arcsData(allVisibleArcs)
      .arcStartLat("startLat")
      .arcStartLng("startLng")
      .arcEndLat("endLat")
      .arcEndLng("endLng")
      .arcColor((d: any) => d.color) // Use arc's assigned color
      .arcDashLength(0.7) // Longer dashes for smoother animation
      .arcDashGap(0.2)
      .arcDashAnimateTime(4000) // Slow, gentle flow animation
      .arcStroke((d: any) => (d.strength || 0.3) * 0.5) // Very thin strokes (0.15-0.25)
      .arcAltitude(0.1) // Low arc height for subtle connections
      .arcAltitudeAutoScale(0.2) // Minimal variation
      .arcLabel((d: any) => `
        <div style="
          background: rgba(0, 0, 0, 0.95);
          padding: 6px 10px;
          border-radius: 4px;
          color: white;
          font-family: monospace;
          font-size: 11px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
        ">
          <div style="opacity: 0.9;">${d.label || 'Data connection'}</div>
        </div>
      `);

    // 4. RINGS LAYER - New repos with pink/magenta glow (expanding rings)
    const now = Date.now();
    const recentPoints = globeData.animatedPoints.filter(p =>
      p.timestamp && (now - p.timestamp) < 7 * 24 * 60 * 60 * 1000
    );

    // Sample points to avoid overwhelming the visualization
    const sampledPoints = recentPoints.filter((_, i) => i % 3 === 0).slice(0, 50);

    // Combine all rings: new repos (pink) + contributor hubs (blue)
    const contributorRings = globeData.contributorHubs.map((h: any) => ({
      lat: h.lat,
      lng: h.lng,
      maxRadius: Math.log(h.contributors + 1) * 0.5,
      contributors: h.contributors,
    }));

    globe
      .ringsData([...sampledPoints, ...contributorRings])
      .ringLat("lat")
      .ringLng("lng")
      .ringMaxRadius((d: any) => d.maxRadius || 1.5)
      .ringPropagationSpeed(1.5)
      .ringRepeatPeriod((d: any) => d.contributors ? 3000 : 2000)
      .ringColor((d: any) =>
        d.contributors
          ? (t: number) => `rgba(96, 165, 250, ${(1 - t) * 0.7})` // Blue for contributors
          : (t: number) => `rgba(255, 80, 200, ${(1 - t) * 0.9})` // Pink for new repos
      )
      .ringAltitude(0.005);

    // 5. ADD NEW ACTIVITY POINTS - PR activity (green) + Trending repos (gold)
    const activityPoints = [
      ...globeData.pullRequests.map((pr: any) => ({
        lat: pr.lat,
        lng: pr.lng,
        size: Math.log(pr.prCount + 1) * 0.3,
        color: 'rgba(34, 197, 94, 0.9)', // Green for PRs
        label: `${pr.prCount} Pull Requests`,
      })),
      ...globeData.trendingRepos.map((repo: any) => ({
        lat: repo.lat,
        lng: repo.lng,
        size: Math.min(repo.velocity / 15, 0.8),
        color: 'rgba(250, 204, 21, 0.95)', // Gold for trending
        label: `Trending: +${Math.floor(repo.velocity)} ⭐/day`,
      })),
    ];

    // Update points to include activity
    globe.pointsData([...globeData.points, ...activityPoints]);

    // 6. LABELS LAYER - Country labels with subtle yellow/amber glow
    globe
      .labelsData(globeData.countries.filter(c => c.repos > 5))
      .labelLat("lat")
      .labelLng("lng")
      .labelText((d: any) => d.country)
      .labelSize((d: any) => Math.log(d.repos + 1) * 0.25) // Smaller
      .labelDotRadius((d: any) => Math.log(d.repos + 1) * 0.1) // Smaller dots
      .labelColor(() => "rgba(255, 220, 100, 0.6)") // Subtle yellow/amber
      .labelResolution(2)
      .labelAltitude(0.01) // Lower altitude
      .labelLabel((d: any) => `
        <div style="
          background: rgba(0, 0, 0, 0.95);
          padding: 6px 10px;
          border-radius: 4px;
          color: white;
          font-family: monospace;
          font-size: 11px;
          border: 1px solid rgba(255, 220, 100, 0.3);
          box-shadow: 0 0 10px rgba(255, 220, 100, 0.2);
        ">
          <div style="font-weight: bold; margin-bottom: 4px; color: rgb(255, 220, 100);">${d.country}</div>
          <div style="opacity: 0.7">Repos: ${d.repos}</div>
          <div style="opacity: 0.7">Stars: ${d.stars.toLocaleString()}</div>
        </div>
      `);
  }, [globeData]); // Only re-run when actual data changes

  const initGlobe = useCallback(async () => {
    if (!Globe || !containerRef.current) return;

    // Import THREE.js
    const THREE = await import('three');

    const globe = Globe()
      (containerRef.current)
      // Globe appearance - particle-based, no solid texture
      .globeImageUrl(null as any) // No Earth texture
      .bumpImageUrl(null as any) // No topology
      .backgroundImageUrl(null as any) // No star field
      // Matte black base material (very subtle)
      .globeMaterial(new THREE.MeshBasicMaterial({
        color: 0x0a0a0a,
        transparent: true,
        opacity: 0.15 // Very subtle base
      }))
      // Minimal atmosphere
      .showAtmosphere(true)
      .atmosphereColor("#ffffff")
      .atmosphereAltitude(0.06)
      // Camera controls
      .enablePointerInteraction(true);

    // Add ghosted world geography (5-10% opacity country outlines)
    fetch('//unpkg.com/world-atlas/countries-110m.json')
      .then(res => res.json())
      .then(countries => {
        globe
          .polygonsData((window as any).topojson.feature(countries, countries.objects.countries).features)
          .polygonCapColor(() => 'rgba(255, 255, 255, 0.02)') // Ultra-subtle fill
          .polygonSideColor(() => 'rgba(255, 255, 255, 0)') // No side color
          .polygonStrokeColor(() => 'rgba(255, 255, 255, 0.08)') // Faint outlines
          .polygonAltitude(0.001); // Almost flat
      })
      .catch(err => console.log('Countries data not loaded'));

    // Create particle sphere geometry
    const particleCount = 2000; // Cloud of particles
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    // Distribute particles on sphere surface with depth variation
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 100 + (Math.random() - 0.5) * 2; // Slight depth variation

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      // Depth-based brightness: closer particles brighter, distant dimmer
      const depth = (positions[i * 3 + 2] + 100) / 200; // 0 to 1
      const brightness = 0.6 + (depth * 0.4); // 0.6 to 1.0
      colors[i * 3] = brightness;     // R
      colors[i * 3 + 1] = brightness; // G
      colors[i * 3 + 2] = brightness; // B
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle material - white/light gray with opacity and vertex colors
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.8,
      opacity: 0.55, // 40-70% range
      transparent: true,
      sizeAttenuation: true,
      vertexColors: true, // Use vertex colors for depth effect
      blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    globe.scene().add(particleSystem);

    // Add subtle noise drift animation to particles
    // Performance: Update at 30fps instead of 60fps to reduce CPU usage
    let time = 0;
    let lastUpdate = Date.now();
    const targetFPS = 30;
    const frameDelay = 1000 / targetFPS;

    const animateParticles = () => {
      const now = Date.now();
      const elapsed = now - lastUpdate;

      // Throttle updates to target FPS for better performance
      if (elapsed > frameDelay) {
        time += 0.0003; // Even slower drift for calm effect
        const positions = particleSystem.geometry.attributes.position.array as Float32Array;

        // Only update every other particle per frame for performance
        const updateStep = 2;
        for (let i = 0; i < particleCount; i += updateStep) {
          const i3 = i * 3;
          const x = positions[i3];
          const y = positions[i3 + 1];
          const z = positions[i3 + 2];

          // Calculate current radius and angles
          const currentRadius = Math.sqrt(x * x + y * y + z * z);

          // Subtle noise-based drift (calm, almost static)
          const noise = Math.sin(time + i * 0.1) * 0.05;
          const newRadius = 100 + noise;

          // Safely calculate angles
          const theta = Math.atan2(y, x);
          const phi = Math.acos(Math.max(-1, Math.min(1, z / Math.max(currentRadius, 0.001))));

          // Update positions with safety checks
          const sinPhi = Math.sin(phi);
          positions[i3] = newRadius * sinPhi * Math.cos(theta);
          positions[i3 + 1] = newRadius * sinPhi * Math.sin(theta);
          positions[i3 + 2] = newRadius * Math.cos(phi);
        }

        particleSystem.geometry.attributes.position.needsUpdate = true;
        lastUpdate = now;
      }

      particleAnimationRef.current = requestAnimationFrame(animateParticles);
    };

    // Start animation loop
    particleAnimationRef.current = requestAnimationFrame(animateParticles);

    // Pure black background
    globe.scene().background = new THREE.Color(0x000000);

    // Minimal lighting setup - low ambient + one soft directional
    const scene = globe.scene();

    // Remove existing lights
    scene.children.filter((obj: any) => obj.type.includes('Light')).forEach((light: any) => {
      scene.remove(light);
    });

    // Add minimal ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    // Add one soft directional light from the front
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    // Set initial camera position
    globe.pointOfView({ lat: 20, lng: 0, altitude: 2.5 }, 0);

    // Camera controls - Optimized for smooth, lightweight interaction
    // Performance: Lower rotation speed and higher damping for calm motion
    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = props.config?.rotationSpeed
      ? 90 / props.config.rotationSpeed
      : 0.3; // Slower default rotation for premium feel
    controls.enableDamping = true;
    controls.dampingFactor = 0.08; // Higher damping = smoother, more inertial motion
    controls.rotateSpeed = 0.5; // Slower manual rotation for precise control
    controls.minDistance = 200;
    controls.maxDistance = 600;
    controls.enablePan = false; // Disable panning for cleaner interaction

    globeEl.current = globe;

    // Set responsive size
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      globe.width(width).height(height);
    }

    // Initial data load
    updateGlobeData();
  }, [props.config?.rotationSpeed, updateGlobeData]);

  // Initialize globe.gl on client side only
  useEffect(() => {
    setIsClient(true);

    // Load topojson for country outlines
    const loadTopojson = () => {
      return new Promise((resolve) => {
        if ((window as any).topojson) {
          resolve(true);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/topojson-client@3/dist/topojson-client.min.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
    };

    // Dynamic import
    Promise.all([
      import("globe.gl"),
      loadTopojson()
    ]).then(([GlobeModule]) => {
      Globe = GlobeModule.default;
      initGlobe();
    });

    const currentFrame = animationFrameRef.current;
    const particleFrame = particleAnimationRef.current;
    return () => {
      if (currentFrame) {
        cancelAnimationFrame(currentFrame);
      }
      if (particleFrame) {
        cancelAnimationFrame(particleFrame);
      }
    };
  }, [initGlobe]);

  // Update globe when data changes
  useEffect(() => {
    if (globeEl.current && isClient) {
      updateGlobeData();
    }
  }, [globeData, isClient, updateGlobeData]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (globeEl.current && containerRef.current) {
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        globeEl.current.width(width).height(height);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* Globe and Stats Container */}
      <div className="w-full h-full flex flex-col md:block">
        {/* Globe container with radial gradient background */}
        <div
          ref={containerRef}
          className="w-full rounded-lg overflow-hidden md:h-full"
          style={{
            minHeight: "450px",
            height: "55vh",
            background: "radial-gradient(circle at center, #0a0a0a 0%, #000000 70%)"
          }}
        />

        {/* Loading state */}
        {!isClient && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-lg z-10">
            <div className="text-white font-mono">Loading globe...</div>
          </div>
        )}

        {/* Desktop Analytics Panels - Absolutely positioned, hidden on mobile */}
        <div className="desktop-panels absolute inset-0 pointer-events-none">
          <div className="pointer-events-auto">
            <AnalyticsPanels
              {...props}
              config={props.config}
              onPanelHover={setHoveredPanel}
              hoveredPanel={hoveredPanel}
            />
          </div>
        </div>

        {/* Desktop Activity Legend - Absolutely positioned, hidden on mobile */}
        <div className="desktop-panels absolute inset-0 pointer-events-none">
          <div className="pointer-events-auto">
            <ActivityLegend />
          </div>
        </div>

        {/* Mobile Stats Panels - Below globe, hidden on desktop */}
        <div className="mobile-panels flex-shrink-0">
          <MobileStatsPanels
            {...props}
            activeTab={mobileActiveTab}
            onTabChange={setMobileActiveTab}
          />
        </div>
      </div>

      {/* Responsive display and animation styles */}
      <style jsx>{`
        /* Hide desktop panels on mobile, show on desktop */
        @media (max-width: 767px) {
          :global(.desktop-panels) {
            display: none !important;
          }
        }

        /* Hide mobile panels on desktop, show on mobile */
        @media (min-width: 768px) {
          :global(.mobile-panels) {
            display: none !important;
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.5);
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}); // Close the memoized component here

function ActivityLegend() {
  return (
    <motion.div
      className="absolute top-1/2 right-2 sm:right-4 -translate-y-1/2 bg-black/90 backdrop-blur-md border-2 border-white/20 rounded-lg p-3 sm:p-4 shadow-2xl min-w-[160px] sm:min-w-[180px]"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1 }}
    >
      <div className="text-xs font-semibold text-white/60 mb-3 tracking-wide">
        ACTIVITY LEGEND
      </div>
      <div className="space-y-2.5">
        {/* Pull Requests */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(34, 197, 94, 0.6)' }} />
          <span className="text-[10px] sm:text-xs text-white/80">Pull Requests</span>
        </div>

        {/* Trending Repos */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(250, 204, 21, 0.8)' }} />
          <span className="text-[10px] sm:text-xs text-white/80">Trending Repos</span>
        </div>

        {/* Contributors */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" style={{ boxShadow: '0 0 8px rgba(96, 165, 250, 0.6)' }} />
          <span className="text-[10px] sm:text-xs text-white/80">Active Contributors</span>
        </div>
      </div>
    </motion.div>
  );
}

function AnalyticsPanels({
  totalRepos,
  activityDelta,
  activityMetrics,
  languageBreakdown,
  timeSeriesData,
  reposByStarRange,
  config,
  onPanelHover,
  hoveredPanel,
}: GlobalSnapshot & {
  config?: GlobeConfig;
  onPanelHover: (panel: string | null) => void;
  hoveredPanel: string | null;
}) {
  return (
    <>
      {/* Top Left - Activity Metrics */}
      {(config?.showActivityMetrics ?? true) && (
        <motion.div
          className="absolute top-4 left-2 sm:left-4 bg-black/90 backdrop-blur-md border-2 border-white/20 p-3 sm:p-4 shadow-2xl min-w-[180px] sm:min-w-[200px] text-white text-xs sm:text-sm"
          whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.4)" }}
          onMouseEnter={() => onPanelHover("activity")}
          onMouseLeave={() => onPanelHover(null)}
        >
          <div className="text-xs font-semibold text-white/60 mb-2">
            ACTIVITY METRICS
          </div>
          <div className="space-y-2">
            <MetricRow
              label="Total Repos"
              value={totalRepos.toLocaleString()}
              trend={activityDelta}
            />
            <MetricRow
              label="Total Stars"
              value={activityMetrics.totalStars.toLocaleString()}
            />
            <MetricRow
              label="Total Forks"
              value={activityMetrics.totalForks.toLocaleString()}
            />
            <MetricRow
              label="Avg Stars/Repo"
              value={activityMetrics.avgStars.toString()}
            />
          </div>
        </motion.div>
      )}

      {/* Top Right - Language Distribution */}
      {(config?.showLanguageDistribution ?? true) && (
        <motion.div
          className="absolute top-4 right-2 sm:right-4 bg-black/90 backdrop-blur-md border-2 border-white/20 p-3 sm:p-4 shadow-2xl min-w-[200px] sm:min-w-[220px] max-h-[240px] sm:max-h-[280px] overflow-y-auto text-white text-xs sm:text-sm"
          whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.4)" }}
          onMouseEnter={() => onPanelHover("languages")}
          onMouseLeave={() => onPanelHover(null)}
        >
          <div className="text-xs font-semibold text-white/60 mb-3">
            TOP LANGUAGES
          </div>
          <div className="space-y-2">
            {languageBreakdown.slice(0, 8).map((lang) => (
              <div key={lang.language} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0 shadow-lg"
                  style={{ backgroundColor: lang.color, boxShadow: `0 0 8px ${lang.color}` }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium truncate">{lang.language}</span>
                    <span className="text-white/60 ml-2">{lang.percentage}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-full mt-1">
                    <div
                      className="h-1 rounded-full transition-all duration-300"
                      style={{
                        width: `${lang.percentage}%`,
                        backgroundColor: lang.color,
                        boxShadow: `0 0 4px ${lang.color}`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Bottom Left - Star Distribution */}
      {(config?.showStarDistribution ?? true) && (
        <motion.div
          className="absolute bottom-4 left-2 sm:left-4 bg-black/90 backdrop-blur-md border-2 border-white/20 p-3 sm:p-4 shadow-2xl min-w-[180px] sm:min-w-[200px] text-white text-xs sm:text-sm"
          whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.4)" }}
          onMouseEnter={() => onPanelHover("stars")}
          onMouseLeave={() => onPanelHover(null)}
        >
          <div className="text-xs font-semibold text-white/60 mb-3">
            STAR DISTRIBUTION
          </div>
          <div className="space-y-1.5">
            {reposByStarRange.map((range) => (
              <div key={range.range} className="flex justify-between text-xs">
                <span className="text-white/70 font-mono">{range.range}</span>
                <span className="font-semibold">{range.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Bottom Right - Daily Activity */}
      {(config?.showDailyActivity ?? true) && (
        <motion.div
          className="absolute bottom-4 right-2 sm:right-4 bg-black/90 backdrop-blur-md border-2 border-white/20 p-3 sm:p-4 shadow-2xl min-w-[220px] sm:min-w-[240px] text-white text-xs sm:text-sm"
          whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.4)" }}
          onMouseEnter={() => onPanelHover("daily")}
          onMouseLeave={() => onPanelHover(null)}
        >
          <div className="text-xs font-semibold text-white/60 mb-3">
            DAILY ACTIVITY (7 DAYS)
          </div>
          <div className="flex items-end gap-1.5 h-20 mb-2">
            {timeSeriesData.map((day, i) => {
              const maxRepos = Math.max(...timeSeriesData.map((d) => d.repos));
              const height = maxRepos > 0 ? (day.repos / maxRepos) * 100 : 5;
              const minHeight = 8; // Minimum visible height
              const displayHeight = Math.max(height, minHeight);

              return (
                <div key={day.date} className="flex-1 flex flex-col items-center group relative">
                  <motion.div
                    className="w-full rounded-sm shadow-lg cursor-pointer"
                    initial={{ height: 0 }}
                    animate={{ height: `${displayHeight}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    style={{
                      background: "linear-gradient(to top, rgb(0, 230, 255), rgb(100, 240, 255))",
                      boxShadow: "0 0 10px rgba(0, 230, 255, 0.4)",
                      minHeight: "8px"
                    }}
                  />
                  <div className="text-[8px] text-white/50 mt-1 font-mono">
                    {new Date(day.date).getDate()}
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black border border-white/20 px-2 py-1 text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    <div className="font-semibold">{new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div className="text-white/70">{day.repos} repos</div>
                    <div className="text-white/70">{day.stars} stars</div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Top Starred Repo Badge - Sleek black box with white outline */}
      {(config?.showTopRepo ?? true) && activityMetrics.topStarredRepo && (
        <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2 sm:bottom-4 sm:left-1/2 md:bottom-auto md:top-[340px] md:left-2 lg:left-4 md:translate-x-0 bg-black text-white px-4 py-3 border-2 border-white/30 shadow-2xl backdrop-blur-sm max-w-[280px]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-left">
            <div className="text-[9px] font-semibold tracking-wider text-white/50 mb-1">
              TOP STARRED REPOSITORY
            </div>
            <div className="font-bold text-sm truncate mb-1">
              {activityMetrics.topStarredRepo.name}
            </div>
            <div className="text-xs text-white/70 font-mono">
              {activityMetrics.topStarredRepo.stars.toLocaleString()} ⭐
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}

// Export memoized component
export { EnhancedGlobeComponent as EnhancedGlobe };
