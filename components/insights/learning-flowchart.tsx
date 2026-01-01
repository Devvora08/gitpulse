"use client";

import { useCallback, useState, memo } from "react";
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  ConnectionMode,
  NodeProps,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import { motion } from "framer-motion";

interface PathData {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
}

// Custom Node Component with animations and hover effects
const CustomNode = memo(({ data }: NodeProps) => {
  const isHighlight = data.highlight;

  return (
    <motion.div
      className={`group relative px-4 py-3 border-2 border-black transition-all duration-300 ${
        isHighlight
          ? "bg-gradient-to-br from-gray-50 to-gray-100 shadow-lg"
          : "bg-white shadow-md hover:shadow-xl"
      }`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
      style={{ minWidth: "140px" }}
    >
      {/* Connection handles - invisible but functional */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ opacity: 0 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ opacity: 0 }}
      />

      {/* Decorative corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-black/40 -translate-x-px -translate-y-px" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-black/40 translate-x-px -translate-y-px" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-black/40 -translate-x-px translate-y-px" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-black/40 translate-x-px translate-y-px" />

      {/* Content */}
      <div className="relative text-center">
        <div className="font-semibold text-[13px] leading-snug text-black whitespace-pre-line group-hover:text-black transition-colors">
          {data.label}
        </div>
      </div>

      {/* Hover underline effect */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-black group-hover:w-3/4 transition-all duration-300" />
    </motion.div>
  );
});

CustomNode.displayName = "CustomNode";

const nodeTypes = {
  custom: CustomNode,
};

const paths: PathData[] = [
  {
    id: "beginner",
    title: "Beginners",
    nodes: [
      { id: "1", type: "custom", position: { x: 250, y: 0 }, data: { label: "🎯 Start Here", highlight: true } },
      { id: "2", type: "custom", position: { x: 100, y: 100 }, data: { label: "Python\nBest all-rounder" } },
      { id: "3", type: "custom", position: { x: 400, y: 100 }, data: { label: "JavaScript\nWeb essential" } },
      { id: "4", type: "custom", position: { x: 100, y: 220 }, data: { label: "Git & GitHub\nVersion control" } },
      { id: "5", type: "custom", position: { x: 400, y: 220 }, data: { label: "VS Code\nBest IDE" } },
      { id: "6", type: "custom", position: { x: 250, y: 340 }, data: { label: "Pick a Path Below ⬇", highlight: true } },
    ],
    edges: [
      { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e1-3", source: "1", target: "3", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e2-4", source: "2", target: "4", style: { stroke: "#000", strokeWidth: 1.5, strokeDasharray: "8,4" }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e3-5", source: "3", target: "5", style: { stroke: "#000", strokeWidth: 1.5, strokeDasharray: "8,4" }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e4-6", source: "4", target: "6", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e5-6", source: "5", target: "6", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    nodes: [
      { id: "1", type: "custom", position: { x: 250, y: 0 }, data: { label: "HTML5 & CSS3\nFundamentals" } },
      { id: "2", type: "custom", position: { x: 250, y: 100 }, data: { label: "JavaScript ES6+\nCore language" } },
      { id: "3", type: "custom", position: { x: 250, y: 200 }, data: { label: "TypeScript\nType safety", highlight: true } },
      { id: "4", type: "custom", position: { x: 100, y: 300 }, data: { label: "React 18\nUI library" } },
      { id: "5", type: "custom", position: { x: 400, y: 300 }, data: { label: "Next.js 14\nFull-stack" } },
      { id: "6", type: "custom", position: { x: 100, y: 420 }, data: { label: "Tailwind CSS\nUtility-first" } },
      { id: "7", type: "custom", position: { x: 400, y: 420 }, data: { label: "Shadcn/UI\nComponents" } },
      { id: "8", type: "custom", position: { x: 250, y: 540 }, data: { label: "Framer Motion\nAnimations" } },
      { id: "9", type: "custom", position: { x: 100, y: 640 }, data: { label: "Zustand\nState mgmt" } },
      { id: "10", type: "custom", position: { x: 400, y: 640 }, data: { label: "React Query\nData fetching" } },
      { id: "11", type: "custom", position: { x: 250, y: 760 }, data: { label: "Vercel\nDeployment", highlight: true } },
    ],
    edges: [
      { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e2-3", source: "2", target: "3", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e3-4", source: "3", target: "4", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e3-5", source: "3", target: "5", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e4-6", source: "4", target: "6", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e5-7", source: "5", target: "7", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e6-8", source: "6", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e7-8", source: "7", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e8-9", source: "8", target: "9", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e8-10", source: "8", target: "10", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e9-11", source: "9", target: "11", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e10-11", source: "10", target: "11", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    nodes: [
      { id: "1", type: "custom", position: { x: 250, y: 0 }, data: { label: "HTTP & REST\nAPI fundamentals" } },
      { id: "2", type: "custom", position: { x: 100, y: 120 }, data: { label: "Node.js\nJavaScript runtime" } },
      { id: "3", type: "custom", position: { x: 400, y: 120 }, data: { label: "Python\nGeneral purpose" } },
      { id: "4", type: "custom", position: { x: 100, y: 240 }, data: { label: "Express.js\nNode framework" } },
      { id: "5", type: "custom", position: { x: 400, y: 240 }, data: { label: "FastAPI\nPython async" } },
      { id: "6", type: "custom", position: { x: 550, y: 120 }, data: { label: "Go\nCloud native" } },
      { id: "7", type: "custom", position: { x: 550, y: 240 }, data: { label: "Gin/Fiber\nGo framework" } },
      { id: "8", type: "custom", position: { x: 250, y: 360 }, data: { label: "PostgreSQL\nRelational DB", highlight: true } },
      { id: "9", type: "custom", position: { x: 100, y: 480 }, data: { label: "Prisma\nORM" } },
      { id: "10", type: "custom", position: { x: 400, y: 480 }, data: { label: "Redis\nCaching" } },
      { id: "11", type: "custom", position: { x: 250, y: 600 }, data: { label: "Docker\nContainers" } },
      { id: "12", type: "custom", position: { x: 100, y: 720 }, data: { label: "AWS/GCP\nCloud platform" } },
      { id: "13", type: "custom", position: { x: 400, y: 720 }, data: { label: "GraphQL\nAPI alternative" } },
    ],
    edges: [
      { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e1-3", source: "1", target: "3", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e1-6", source: "1", target: "6", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e2-4", source: "2", target: "4", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e3-5", source: "3", target: "5", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e6-7", source: "6", target: "7", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e4-8", source: "4", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e5-8", source: "5", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e7-8", source: "7", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e8-9", source: "8", target: "9", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e8-10", source: "8", target: "10", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e9-11", source: "9", target: "11", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e10-11", source: "10", target: "11", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e11-12", source: "11", target: "12", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e11-13", source: "11", target: "13", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
    ],
  },
  {
    id: "systems",
    title: "Systems",
    nodes: [
      { id: "1", type: "custom", position: { x: 250, y: 0 }, data: { label: "CS Fundamentals\nData structures" } },
      { id: "2", type: "custom", position: { x: 250, y: 120 }, data: { label: "Algorithms\nComplexity" } },
      { id: "3", type: "custom", position: { x: 100, y: 240 }, data: { label: "C/C++\nLow-level" } },
      { id: "4", type: "custom", position: { x: 400, y: 240 }, data: { label: "Rust\nMemory safety", highlight: true } },
      { id: "5", type: "custom", position: { x: 100, y: 360 }, data: { label: "Memory Mgmt\nPointers" } },
      { id: "6", type: "custom", position: { x: 400, y: 360 }, data: { label: "Ownership\nBorrow checker" } },
      { id: "7", type: "custom", position: { x: 250, y: 480 }, data: { label: "Operating Systems\nLinux/Unix" } },
      { id: "8", type: "custom", position: { x: 100, y: 600 }, data: { label: "Networking\nTCP/UDP" } },
      { id: "9", type: "custom", position: { x: 400, y: 600 }, data: { label: "Concurrency\nMultithreading" } },
      { id: "10", type: "custom", position: { x: 250, y: 720 }, data: { label: "Systems Design\nArchitecture" } },
      { id: "11", type: "custom", position: { x: 100, y: 840 }, data: { label: "Embedded\nIoT devices" } },
      { id: "12", type: "custom", position: { x: 400, y: 840 }, data: { label: "Performance\nOptimization" } },
    ],
    edges: [
      { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#000", strokeWidth: 2.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 20, height: 20 } },
      { id: "e2-3", source: "2", target: "3", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e2-4", source: "2", target: "4", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e3-5", source: "3", target: "5", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e4-6", source: "4", target: "6", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e5-7", source: "5", target: "7", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e6-7", source: "6", target: "7", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e7-8", source: "7", target: "8", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e7-9", source: "7", target: "9", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e8-10", source: "8", target: "10", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e9-10", source: "9", target: "10", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e10-11", source: "10", target: "11", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
      { id: "e10-12", source: "10", target: "12", style: { stroke: "#000", strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#000", width: 18, height: 18 } },
    ],
  },
];

export function LearningFlowchart() {
  const [selectedPath, setSelectedPath] = useState<string>("beginner");
  const currentPath = paths.find((p) => p.id === selectedPath) || paths[0];

  const [nodes, setNodes, onNodesChange] = useNodesState(currentPath.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(currentPath.edges);

  const handlePathChange = useCallback((pathId: string) => {
    const path = paths.find((p) => p.id === pathId);
    if (path) {
      setSelectedPath(pathId);
      setNodes(path.nodes);
      setEdges(path.edges);
    }
  }, [setNodes, setEdges]);

  return (
    <>
      <style jsx global>{`
        /* Custom edge styles */
        .react-flow__edge-path {
          stroke-linecap: round;
          stroke-linejoin: round;
          transition: stroke-width 0.2s ease;
        }

        .react-flow__edge:hover .react-flow__edge-path {
          stroke-width: 3px !important;
          filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.3));
        }

        .react-flow__edge.animated .react-flow__edge-path {
          stroke-dasharray: 8;
          animation: dashdraw 0.8s linear infinite;
        }

        @keyframes dashdraw {
          to {
            stroke-dashoffset: -16;
          }
        }

        /* Custom control button hover effects */
        .react-flow__controls button:hover {
          background: #f5f5f5 !important;
          transform: scale(1.05);
        }

        /* Edge selection highlight */
        .react-flow__edge.selected .react-flow__edge-path {
          stroke-width: 3px !important;
          filter: drop-shadow(0 0 6px rgba(0, 0, 0, 0.4));
        }

        /* Mobile optimizations */
        @media (max-width: 768px) {
          .react-flow__controls {
            bottom: 8px !important;
            right: 8px !important;
            left: auto !important;
          }

          .react-flow__controls button {
            width: 28px !important;
            height: 28px !important;
            padding: 4px !important;
            border-width: 1px !important;
          }

          .react-flow__controls button svg {
            width: 14px !important;
            height: 14px !important;
          }
        }
      `}</style>
      <div className="space-y-6">
      {/* Path Selector */}
      <div className="flex flex-wrap gap-2 md:gap-3">
        {paths.map((path) => (
          <motion.button
            key={path.id}
            onClick={() => handlePathChange(path.id)}
            className={`relative px-3 py-2 md:px-5 md:py-2.5 border-2 font-semibold text-xs md:text-sm transition-all overflow-hidden group ${
              selectedPath === path.id
                ? "border-black bg-black text-white shadow-lg"
                : "border-black/30 bg-white text-black hover:border-black hover:shadow-md"
            }`}
            whileHover={{ scale: selectedPath === path.id ? 1 : 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Decorative corner brackets */}
            {selectedPath === path.id && (
              <>
                <span className="absolute top-0 left-0 w-1.5 h-1.5 border-t-2 border-l-2 border-white/60" />
                <span className="absolute top-0 right-0 w-1.5 h-1.5 border-t-2 border-r-2 border-white/60" />
                <span className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b-2 border-l-2 border-white/60" />
                <span className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b-2 border-r-2 border-white/60" />
              </>
            )}
            {/* Hover underline effect */}
            {selectedPath !== path.id && (
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black group-hover:w-full transition-all duration-300" />
            )}
            {path.title}
          </motion.button>
        ))}
      </div>

      {/* Info Banner */}
      <motion.div
        className="relative bg-gradient-to-br from-black/5 to-black/[0.02] border-2 border-black/20 p-3 md:p-4 overflow-hidden"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-black/10 to-transparent" />
        <p className="relative text-xs md:text-sm text-black/70 font-mono">
          💡 <strong className="text-black/90">Interactive Mode:</strong> Drag blocks around to explore! The connections stay intact.
        </p>
      </motion.div>

      {/* React Flow Chart */}
      <motion.div
        className="relative w-full bg-gradient-to-br from-white to-gray-50 border-2 border-black shadow-lg h-[500px] md:h-[600px]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        key={selectedPath}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15, maxZoom: 1.2 }}
          attributionPosition="bottom-left"
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
          connectionMode={ConnectionMode.Loose}
          className="bg-transparent"
          minZoom={0.3}
          maxZoom={1.5}
        >
          <Background
            color="#d4d4d4"
            gap={20}
            size={1.5}
            style={{ opacity: 0.25 }}
            className="bg-gradient-to-br from-white to-gray-50"
          />
          <Controls
            showZoom={true}
            showFitView={true}
            showInteractive={false}
            className="!border-2 !border-black !bg-white !shadow-md rounded-none"
          />
        </ReactFlow>
      </motion.div>

      {/* Meta Skill Note */}
      <motion.div
        className="border-t-2 border-black pt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h3 className="text-lg md:text-xl font-bold mb-3">
          The Meta-Skill: Learning How to Learn
        </h3>
        <p className="text-sm md:text-base text-black/80 leading-relaxed">
          <span className="hidden md:inline">
            Trends change. Languages rise and fall. The most valuable skill is
            learning how to quickly pick up new tools. Focus on fundamentals:
            data structures, algorithms, system design, and how computers
            actually work. The specific language matters less than you think.
          </span>
          <span className="md:hidden">
            Focus on fundamentals: data structures, algorithms, system design.
            Learn how to learn. Specific languages matter less than you think.
          </span>
        </p>
      </motion.div>
    </div>
    </>
  );
}
