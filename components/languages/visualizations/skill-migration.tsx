"use client";

import { useEffect, useRef, useState } from "react";
import type { MigrationFlow } from "@/types/language-stats";

interface SkillMigrationProps {
  data: MigrationFlow[];
}

interface LanguagePosition {
  x: number;
  y: number;
  name: string;
}

export function SkillMigration({ data }: SkillMigrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredFlow, setHoveredFlow] = useState<MigrationFlow | null>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const flowProgressRef = useRef(0);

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

    // Extract unique languages and create positions
    const languages = Array.from(
      new Set(data.flatMap((d) => [d.from, d.to]))
    );

    // Position languages in a circular layout
    const positions: LanguagePosition[] = languages.map((lang, i) => {
      const angle = (i / languages.length) * Math.PI * 2 - Math.PI / 2;
      const radius = Math.min(rect.width, rect.height) * 0.32;
      return {
        name: lang,
        x: rect.width / 2 + Math.cos(angle) * radius,
        y: rect.height / 2 + Math.sin(angle) * radius,
      };
    });

    const animate = () => {
      flowProgressRef.current = (flowProgressRef.current + 0.005) % 1;

      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw subtle grid circle at center
      ctx.strokeStyle = "rgba(0, 0, 0, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rect.width / 2, rect.height / 2, Math.min(rect.width, rect.height) * 0.32, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rect.width / 2, rect.height / 2, Math.min(rect.width, rect.height) * 0.16, 0, Math.PI * 2);
      ctx.stroke();

      // Draw center point
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.arc(rect.width / 2, rect.height / 2, 2, 0, Math.PI * 2);
      ctx.fill();

      // Sort flows by strength (draw weaker ones first)
      const sortedFlows = [...data].sort((a, b) => a.strength - b.strength);

      // Draw flow lines with animation
      sortedFlows.forEach((flow) => {
        const from = positions.find((p) => p.name === flow.from);
        const to = positions.find((p) => p.name === flow.to);

        if (!from || !to) return;

        const isHovered =
          hoveredFlow?.from === flow.from && hoveredFlow?.to === flow.to;
        const baseOpacity = flow.strength * 0.75;
        const opacity = isHovered ? Math.min(baseOpacity + 0.25, 1) : baseOpacity;
        const lineWidth = isHovered ? 2.5 : 1 + flow.strength * 2;

        // Calculate curve control point
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        const controlX = midX + (to.y - from.y) * 0.15;
        const controlY = midY - (to.x - from.x) * 0.15;

        // Draw the flow line
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(controlX, controlY, to.x, to.y);
        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        // Draw directional arrow at the end
        const arrowT = 0.85;
        const arrowX =
          (1 - arrowT) * (1 - arrowT) * from.x +
          2 * (1 - arrowT) * arrowT * controlX +
          arrowT * arrowT * to.x;
        const arrowY =
          (1 - arrowT) * (1 - arrowT) * from.y +
          2 * (1 - arrowT) * arrowT * controlY +
          arrowT * arrowT * to.y;

        // Calculate arrow direction
        const arrowT2 = arrowT - 0.05;
        const prevX =
          (1 - arrowT2) * (1 - arrowT2) * from.x +
          2 * (1 - arrowT2) * arrowT2 * controlX +
          arrowT2 * arrowT2 * to.x;
        const prevY =
          (1 - arrowT2) * (1 - arrowT2) * from.y +
          2 * (1 - arrowT2) * arrowT2 * controlY +
          arrowT2 * arrowT2 * to.y;

        const angle = Math.atan2(arrowY - prevY, arrowX - prevX);
        const arrowSize = isHovered ? 8 : 6;

        ctx.save();
        ctx.translate(arrowX, arrowY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(arrowSize, 0);
        ctx.lineTo(-arrowSize / 2, -arrowSize / 2);
        ctx.lineTo(-arrowSize / 2, arrowSize / 2);
        ctx.closePath();
        ctx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
        ctx.fill();
        ctx.restore();

        // Draw animated dots along the flow
        const numDots = Math.ceil(flow.strength * 3) + 1;
        for (let i = 0; i < numDots; i++) {
          const t = (flowProgressRef.current + i / numDots) % 1;
          const x =
            (1 - t) * (1 - t) * from.x +
            2 * (1 - t) * t * controlX +
            t * t * to.x;
          const y =
            (1 - t) * (1 - t) * from.y +
            2 * (1 - t) * t * controlY +
            t * t * to.y;

          const dotOpacity = isHovered ? 0.9 : 0.4 + flow.strength * 0.4;
          const dotSize = isHovered ? 3 : 2;

          ctx.beginPath();
          ctx.arc(x, y, dotSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 0, 0, ${dotOpacity})`;
          ctx.fill();
        }

        // Draw flow strength indicator (contributor count) near midpoint
        if (isHovered) {
          ctx.font = "10px monospace";
          ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const t = 0.5;
          const labelX =
            (1 - t) * (1 - t) * from.x +
            2 * (1 - t) * t * controlX +
            t * t * to.x;
          const labelY =
            (1 - t) * (1 - t) * from.y +
            2 * (1 - t) * t * controlY +
            t * t * to.y;

          // Draw background box
          const text = `${flow.contributorCount}`;
          const metrics = ctx.measureText(text);
          const padding = 4;
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.fillRect(
            labelX - metrics.width / 2 - padding,
            labelY - 6 - padding,
            metrics.width + padding * 2,
            12 + padding * 2
          );
          ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
          ctx.strokeRect(
            labelX - metrics.width / 2 - padding,
            labelY - 6 - padding,
            metrics.width + padding * 2,
            12 + padding * 2
          );

          ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
          ctx.fillText(text, labelX, labelY);
        }
      });

      // Draw language nodes and labels
      positions.forEach((pos) => {
        const isInvolvedInHover =
          hoveredFlow &&
          (hoveredFlow.from === pos.name || hoveredFlow.to === pos.name);

        // Draw language node
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, isInvolvedInHover ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isInvolvedInHover
          ? "rgba(0, 0, 0, 1)"
          : "rgba(0, 0, 0, 0.75)";
        ctx.fill();

        // Draw white border around node
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, isInvolvedInHover ? 7 : 5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = isInvolvedInHover ? 2 : 1;
        ctx.stroke();

        // Always draw language labels
        ctx.font = isInvolvedInHover ? "bold 11px monospace" : "10px monospace";
        ctx.fillStyle = isInvolvedInHover
          ? "rgba(0, 0, 0, 1)"
          : "rgba(0, 0, 0, 0.8)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Position label outside the circle
        const labelAngle = Math.atan2(
          pos.y - rect.height / 2,
          pos.x - rect.width / 2
        );
        const labelDist = isInvolvedInHover ? 18 : 16;
        const labelX = pos.x + Math.cos(labelAngle) * labelDist;
        const labelY = pos.y + Math.sin(labelAngle) * labelDist;

        ctx.fillText(pos.name, labelX, labelY);
      });

      // Draw title in center
      ctx.font = "11px monospace";
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.textAlign = "center";
      ctx.fillText("Migration", rect.width / 2, rect.height / 2 - 8);
      ctx.fillText("Patterns", rect.width / 2, rect.height / 2 + 8);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [data, hoveredFlow]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Simple proximity detection for flows
    let closestFlow: MigrationFlow | null = null;
    let closestDist = Infinity;

    const languages = Array.from(
      new Set(data.flatMap((d) => [d.from, d.to]))
    );

    const positions: LanguagePosition[] = languages.map((lang, i) => {
      const angle = (i / languages.length) * Math.PI * 2 - Math.PI / 2;
      const radius = Math.min(rect.width, rect.height) * 0.32;
      return {
        name: lang,
        x: rect.width / 2 + Math.cos(angle) * radius,
        y: rect.height / 2 + Math.sin(angle) * radius,
      };
    });

    data.forEach((flow) => {
      const from = positions.find((p) => p.name === flow.from);
      const to = positions.find((p) => p.name === flow.to);

      if (!from || !to) return;

      // Check distance to line segment
      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;

      const dist = Math.sqrt((x - midX) ** 2 + (y - midY) ** 2);

      if (dist < closestDist && dist < 40) {
        closestDist = dist;
        closestFlow = flow;
      }
    });

    setHoveredFlow(closestFlow);
  };

  return (
    <div className="relative w-full h-[350px] md:h-[450px]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredFlow(null)}
      />

      {hoveredFlow && (
        <div className="absolute top-4 right-4 bg-white border-2 border-black px-4 py-3 pointer-events-none shadow-lg">
          <p className="text-black font-mono text-sm font-bold">
            {hoveredFlow.from} → {hoveredFlow.to}
          </p>
          <div className="text-black/70 text-xs mt-2 space-y-1">
            <p>
              Contributors:{" "}
              <span className="font-semibold">{hoveredFlow.contributorCount}</span>
            </p>
            <p>
              Strength:{" "}
              <span className="font-semibold">
                {(hoveredFlow.strength * 100).toFixed(0)}%
              </span>
            </p>
            <p className="text-[10px] text-black/50 mt-1 pt-1 border-t border-black/10">
              Line thickness = migration strength
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
