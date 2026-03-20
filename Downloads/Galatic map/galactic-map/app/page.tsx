"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import WalletInput from "@/components/WalletInput";
import ChainPanel from "@/components/ChainPanel";
import { GraphData, GraphNode, ChainData } from "@/types";

const GalacticMap = dynamic(() => import("@/components/GalacticMap"), {
  ssr: false,
  loading: () => null,
});

type AppState = "idle" | "loading" | "ready" | "error";

export default function Home() {
  const [state, setState] = useState<AppState>("idle");
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [chainData, setChainData] = useState<ChainData[]>([]);
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [wallet, setWallet] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  const handleSubmit = useCallback(async (address: string) => {
    setState("loading");
    setWallet(address);
    setSelectedNode(null);

    try {
      // Fetch graph data
      const res = await fetch(`/api/transactions?address=${address}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      setGraphData(data.graph);
      setChainData(data.chainData);

      // Build shareable URL
      const url = `${window.location.origin}?address=${address}`;
      setShareUrl(url);

      // Generate AI background
      const totalTxs = data.chainData.reduce(
        (sum: number, c: ChainData) => sum + c.txs.length,
        0
      );
      const dominantChain = [...data.chainData].sort(
        (a: ChainData, b: ChainData) => b.txs.length - a.txs.length
      )[0];

      const prompt = `A cinematic deep-space nebula, neon ${
        dominantChain?.name === "Ethereum"
          ? "violet and blue"
          : dominantChain?.name === "Base"
          ? "electric blue and cyan"
          : "teal and green"
      } highlights, ${totalTxs} glowing star clusters, photorealistic 4k space art, no text`;

      fetch("/api/background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
        .then((r) => r.json())
        .then((bg) => {
          if (bg.url) setBackgroundUrl(bg.url);
        })
        .catch(() => {}); // background is non-critical

      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      {/* Landing overlay */}
      {state === "idle" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#020010]">
          {/* Star field */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 80 }).map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: Math.random() * 2 + 1 + "px",
                  height: Math.random() * 2 + 1 + "px",
                  top: Math.random() * 100 + "%",
                  left: Math.random() * 100 + "%",
                  opacity: Math.random() * 0.7 + 0.1,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-8 px-4 text-center">
            <div>
              <p className="text-purple-400 text-xs tracking-[0.4em] uppercase mb-3">
                On-Chain Universe
              </p>
              <h1 className="text-5xl font-bold text-white tracking-tight">
                Galactic Map
              </h1>
              <p className="text-white/40 text-sm mt-3 max-w-sm">
                Visualize your multichain activity across Ethereum, Base, and Arbitrum as a living 3D galaxy.
              </p>
            </div>
            <WalletInput onSubmit={handleSubmit} loading={false} />
          </div>
        </div>
      )}

      {/* Loading state */}
      {state === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#020010]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
            <p className="text-purple-300 font-mono text-sm tracking-widest">
              SCANNING CHAINS...
            </p>
          </div>
        </div>
      )}

      {/* Error state */}
      {state === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#020010]">
          <p className="text-red-400 font-mono mb-4">Failed to load chain data.</p>
          <button
            onClick={() => setState("idle")}
            className="px-6 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono text-sm transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* 3D Map */}
      {state === "ready" && graphData && (
        <>
          <GalacticMap
            graphData={graphData}
            chainData={chainData}
            backgroundUrl={backgroundUrl}
            onNodeClick={setSelectedNode}
          />

          {/* HUD */}
          <div className="absolute top-4 left-4 z-50 flex flex-col gap-2">
            <div className="bg-black/50 backdrop-blur-sm border border-purple-500/20 rounded-xl px-4 py-2">
              <p className="text-purple-400 text-xs tracking-widest uppercase">Wallet</p>
              <p className="text-white font-mono text-xs mt-0.5">
                {wallet.slice(0, 8)}...{wallet.slice(-6)}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={copyShareLink}
                className="px-3 py-2 rounded-xl bg-purple-600/80 hover:bg-purple-500 text-white font-mono text-xs transition backdrop-blur-sm"
              >
                Copy Share Link
              </button>
              <button
                onClick={() => setState("idle")}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs transition backdrop-blur-sm"
              >
                New Map
              </button>
            </div>
          </div>

          {/* Chain legend */}
          <div className="absolute bottom-4 left-4 z-50 flex gap-3">
            {chainData.map((c) => (
              <div
                key={c.chainId}
                className="flex items-center gap-2 bg-black/50 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-1.5"
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                <span className="text-white/70 font-mono text-xs">{c.name}</span>
                <span className="text-white/40 font-mono text-xs">{c.txs.length} txs</span>
              </div>
            ))}
          </div>

          {/* Bridge legend */}
          <div className="absolute bottom-4 right-4 z-50 flex flex-col gap-1 bg-black/50 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-amber-400" />
              <span className="text-white/50 font-mono text-xs">Bridge</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-purple-500" />
              <span className="text-white/50 font-mono text-xs">Activity</span>
            </div>
          </div>

          <ChainPanel
            node={selectedNode}
            chainData={chainData}
            onClose={() => setSelectedNode(null)}
          />
        </>
      )}
    </main>
  );
}
