"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { GraphData, GraphNode, ChainData } from "@/types";

// SSR-safe import — typed as any to avoid missing declaration errors pre-install
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ForceGraph3D = dynamic(() => import("react-force-graph-3d"), {
  ssr: false,
}) as any;

interface Props {
  graphData: GraphData;
  chainData: ChainData[];
  backgroundUrl: string | null;
  onNodeClick: (node: GraphNode) => void;
}

export default function GalacticMap({
  graphData,
  chainData,
  backgroundUrl,
  onNodeClick,
}: Props) {
  const fgRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const update = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Auto-rotate
  useEffect(() => {
    if (!fgRef.current) return;
    let angle = 0;
    const interval = setInterval(() => {
      angle += 0.002;
      fgRef.current.cameraPosition({
        x: 300 * Math.sin(angle),
        z: 300 * Math.cos(angle),
      });
    }, 16);
    return () => clearInterval(interval);
  }, [graphData]);

  const nodeThreeObject = useCallback((node: any) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const THREE = require("three");
    const isWallet = node.id === "wallet";
    const size = isWallet ? 8 : Math.max(12, node.val);

    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(node.color),
      emissive: new THREE.Color(node.color),
      emissiveIntensity: isWallet ? 1.5 : 0.8,
      roughness: 0.2,
      metalness: 0.8,
    });

    const mesh = new THREE.Mesh(geometry, material);

    // Glow ring for chain planets
    if (!isWallet) {
      const ringGeo = new THREE.RingGeometry(size + 2, size + 5, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 4;
      mesh.add(ring);
    }

    return mesh;
  }, []);

  const linkColor = useCallback((link: any) => {
    return link.isBridge ? "#f59e0b" : "#7c3aed";
  }, []);

  const linkWidth = useCallback((link: any) => {
    return link.isBridge ? 2 : 0.5;
  }, []);

  return (
    <div
      className="absolute inset-0"
      style={
        backgroundUrl
          ? {
              backgroundImage: `url(${backgroundUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : { background: "radial-gradient(ellipse at center, #0d0025 0%, #020010 100%)" }
      }
    >
      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="rgba(0,0,0,0)"
        nodeThreeObject={nodeThreeObject}
        nodeLabel={(node: any) => `${node.name} — ${node.txCount} txs`}
        linkColor={linkColor}
        linkWidth={linkWidth}
        linkCurvature={0.3}
        linkDirectionalParticles={(link: any) => (link.isBridge ? 6 : 2)}
        linkDirectionalParticleSpeed={0.004}
        linkDirectionalParticleWidth={(link: any) => (link.isBridge ? 3 : 1.5)}
        linkDirectionalParticleColor={linkColor}
        onNodeClick={(node: any) => onNodeClick(node as GraphNode)}
        enableNodeDrag={true}
        showNavInfo={false}
      />
    </div>
  );
}
