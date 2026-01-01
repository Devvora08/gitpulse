"use client";

import { useEffect, useRef, useState } from "react";
import type { LearningShippingData } from "@/types/language-stats";

interface LearningShippingProps {
  data: LearningShippingData[];
}

export function LearningShipping({ data }: LearningShippingProps) {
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

    // Sort by total repos for better visual
    const sortedData = [...data].sort((a, b) => b.totalRepos - a.totalRepos);

    const barHeight = 30;
    const barGap = 8;
    const maxBarWidth = rect.width * 0.7;
    const centerX = rect.width / 2;

    const animate = () => {
      progressRef.current = Math.min(progressRef.current + 0.02, 1);

      ctx.clearRect(0, 0, rect.width, rect.height);

      sortedData.forEach((lang, index) => {
        const y = 40 + index * (barHeight + barGap);

        const learningRatio = lang.learningScore / 100;
        const shippingRatio = lang.shippingScore / 100;
        const total = learningRatio + shippingRatio;

        const learningWidth =
          (learningRatio / total) * maxBarWidth * progressRef.current;
        const shippingWidth =
          (shippingRatio / total) * maxBarWidth * progressRef.current;

        const isHovered = hoveredLang === lang.language;
        const opacity = isHovered ? 1 : 0.8;

        // Draw learning bar (left side) - lighter gray
        ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 0.35})`;
        ctx.fillRect(centerX - learningWidth, y, learningWidth, barHeight);

        // Draw shipping bar (right side) - darker gray/black
        ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 0.75})`;
        ctx.fillRect(centerX, y, shippingWidth, barHeight);

        // Draw bar borders for definition
        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.5})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(centerX - learningWidth, y, learningWidth, barHeight);
        ctx.strokeRect(centerX, y, shippingWidth, barHeight);

        // Draw center line
        ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(centerX, y);
        ctx.lineTo(centerX, y + barHeight);
        ctx.stroke();

        // Draw language name
        ctx.font = isHovered ? "bold 11px monospace" : "11px monospace";
        ctx.fillStyle = isHovered
          ? "rgba(0, 0, 0, 1)"
          : "rgba(0, 0, 0, 0.85)";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(lang.language, centerX - learningWidth - 10, y + barHeight / 2);

        // Draw percentage labels on hover
        if (isHovered) {
          ctx.font = "10px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "rgba(0, 0, 0, 0.9)";

          // Learning label
          if (learningWidth > 40) {
            ctx.fillText(
              `${lang.learningScore.toFixed(0)}%`,
              centerX - learningWidth / 2,
              y + barHeight / 2
            );
          }

          // Shipping label
          if (shippingWidth > 40) {
            ctx.fillText(
              `${lang.shippingScore.toFixed(0)}%`,
              centerX + shippingWidth / 2,
              y + barHeight / 2
            );
          }
        }
      });

      // Draw axis labels
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillText("← LEARNING", centerX - maxBarWidth / 4, 20);
      ctx.fillText("SHIPPING →", centerX + maxBarWidth / 4, 20);

      // Draw center axis line at top
      ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX, 30);
      ctx.lineTo(centerX, 40 + sortedData.length * (barHeight + barGap));
      ctx.stroke();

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
    const y = e.clientY - rect.top;

    const sortedData = [...data].sort((a, b) => b.totalRepos - a.totalRepos);
    const barHeight = 30;
    const barGap = 8;

    let found = null;

    sortedData.forEach((lang, index) => {
      const barY = 40 + index * (barHeight + barGap);

      if (y >= barY && y <= barY + barHeight) {
        found = lang.language;
      }
    });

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
              Repositories:{" "}
              <span className="font-semibold">
                {data.find((d) => d.language === hoveredLang)?.totalRepos.toLocaleString()}
              </span>
            </p>
            <p>
              Learning:{" "}
              <span className="font-semibold">
                {data.find((d) => d.language === hoveredLang)?.learningScore.toFixed(0)}%
              </span>
            </p>
            <p>
              Shipping:{" "}
              <span className="font-semibold">
                {data.find((d) => d.language === hoveredLang)?.shippingScore.toFixed(0)}%
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
