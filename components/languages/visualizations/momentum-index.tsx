"use client";

import { useEffect, useRef, useState } from "react";
import type { MomentumData } from "@/types/language-stats";

interface MomentumIndexProps {
  data: MomentumData[];
}

export function MomentumIndex({ data }: MomentumIndexProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const progressRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Adjust sizing for mobile vs desktop
    const isMobile = rect.width < 768;
    const baseRadius = Math.min(rect.width, rect.height) * (isMobile ? 0.18 : 0.25);
    const maxRadius = baseRadius + (isMobile ? 50 : 80);

    // Sort by momentum for better visual hierarchy
    const sortedData = [...data].sort((a, b) => b.momentumScore - a.momentumScore);

    const animate = () => {
      progressRef.current = Math.min(progressRef.current + 0.015, 1);

      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw background circles (grid)
      ctx.strokeStyle = "rgba(0, 0, 0, 0.15)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const r = baseRadius + (i * 20);
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw center point
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();

      const totalScore = sortedData.reduce((sum, d) => sum + d.momentumScore, 0);
      let currentAngle = -Math.PI / 2; // Start from top

      sortedData.forEach((lang, index) => {
        const arcLength = (lang.momentumScore / totalScore) * Math.PI * 2;
        const normalizedGrowth = lang.contributorGrowth / 100;
        const arcThickness = 8 + normalizedGrowth * 24; // 8-32px
        const radius = baseRadius + 40;

        const isHovered = hoveredLang === lang.language;
        const opacity = isHovered ? 1 : 0.95;
        const strokeOpacity = isHovered ? 1 : 0.9;

        // Draw arc with gradient effect
        ctx.beginPath();
        ctx.arc(
          centerX,
          centerY,
          radius,
          currentAngle,
          currentAngle + arcLength * progressRef.current,
          false
        );
        ctx.strokeStyle = `rgba(0, 0, 0, ${strokeOpacity})`;
        ctx.lineWidth = arcThickness;
        ctx.lineCap = "round";
        ctx.stroke();

        // Draw inner highlight line
        if (progressRef.current > 0.3) {
          ctx.beginPath();
          ctx.arc(
            centerX,
            centerY,
            radius - arcThickness / 2 + 2,
            currentAngle,
            currentAngle + arcLength * progressRef.current,
            false
          );
          ctx.strokeStyle = `rgba(0, 0, 0, ${strokeOpacity * 0.5})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Draw radial line from center to arc start
        if (progressRef.current > 0.5) {
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          const lineEndX = centerX + Math.cos(currentAngle) * (radius - arcThickness / 2 - 5);
          const lineEndY = centerY + Math.sin(currentAngle) * (radius - arcThickness / 2 - 5);
          ctx.lineTo(lineEndX, lineEndY);
          ctx.strokeStyle = `rgba(0, 0, 0, 0.3)`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Draw language label
        if (progressRef.current > 0.7) {
          const labelAngle = currentAngle + arcLength / 2;
          const labelRadius = maxRadius + (isMobile ? 12 : 20);
          const labelX = centerX + Math.cos(labelAngle) * labelRadius;
          const labelY = centerY + Math.sin(labelAngle) * labelRadius;

          const labelFontSize = isMobile ? 9 : 11;
          ctx.font = isHovered ? `bold ${labelFontSize}px monospace` : `${labelFontSize}px monospace`;
          ctx.fillStyle = isHovered ? "rgba(0, 0, 0, 1)" : "rgba(0, 0, 0, 0.85)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(lang.language, labelX, labelY);

          // Draw momentum score
          const scoreY = labelY + (isMobile ? 11 : 14);
          ctx.font = `${isMobile ? 7 : 9}px monospace`;
          ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
          ctx.fillText(`${lang.momentumScore.toFixed(0)}`, labelX, scoreY);

          // Draw connecting line from arc to label
          ctx.beginPath();
          const arcPointX = centerX + Math.cos(labelAngle) * (radius + arcThickness / 2);
          const arcPointY = centerY + Math.sin(labelAngle) * (radius + arcThickness / 2);
          ctx.moveTo(arcPointX, arcPointY);
          ctx.lineTo(labelX, labelY - 10);
          ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        currentAngle += arcLength;
      });

      // Draw center legend
      if (progressRef.current > 0.8) {
        ctx.font = `${isMobile ? 8 : 10}px monospace`;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.textAlign = "center";
        const legendOffset = isMobile ? 35 : 50;
        ctx.fillText("Momentum", centerX, centerY - legendOffset);
        ctx.fillText("Score", centerX, centerY - legendOffset + 12);
      }

      if (progressRef.current < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [data, hoveredLang]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) + Math.PI / 2;
    const normalizedAngle = angle < 0 ? angle + Math.PI * 2 : angle;

    const isMobile = rect.width < 768;
    const baseRadius = Math.min(rect.width, rect.height) * (isMobile ? 0.18 : 0.25);
    const radius = baseRadius + 40;
    const sortedData = [...data].sort((a, b) => b.momentumScore - a.momentumScore);
    const totalScore = sortedData.reduce((sum, d) => sum + d.momentumScore, 0);

    let currentAngle = 0;
    let found = null;

    for (let i = 0; i < sortedData.length; i++) {
      const lang = sortedData[i];
      const arcLength = (lang.momentumScore / totalScore) * Math.PI * 2;
      const normalizedGrowth = lang.contributorGrowth / 100;
      const arcThickness = 8 + normalizedGrowth * 24;

      if (
        normalizedAngle >= currentAngle &&
        normalizedAngle <= currentAngle + arcLength &&
        distance >= radius - arcThickness / 2 - 10 &&
        distance <= radius + arcThickness / 2 + 10
      ) {
        found = lang.language;
        break;
      }

      currentAngle += arcLength;
    }

    setHoveredLang(found);
  };

  return (
    <div className="relative w-full h-[350px] md:h-[450px]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredLang(null)}
      />

      {hoveredLang && (
        <div className="absolute top-4 right-4 bg-white border-2 border-black px-4 py-3 pointer-events-none shadow-lg">
          <p className="text-black font-mono text-sm font-bold">{hoveredLang}</p>
          <div className="text-black/70 text-xs mt-2 space-y-1">
            <p>
              Momentum:{" "}
              <span className="font-semibold">
                {data.find((d) => d.language === hoveredLang)?.momentumScore.toFixed(1)}
              </span>
            </p>
            <p>
              Growth:{" "}
              <span className="font-semibold">
                {data.find((d) => d.language === hoveredLang)?.contributorGrowth.toFixed(1)}%
              </span>
            </p>
            <p className="text-[10px] text-black/50 mt-1 pt-1 border-t border-black/10">
              Arc thickness = contributor growth
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
