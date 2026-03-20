"use client";

import { ChainData, GraphNode } from "@/types";

interface Props {
  node: GraphNode | null;
  chainData: ChainData[];
  onClose: () => void;
}

export default function ChainPanel({ node, chainData, onClose }: Props) {
  if (!node || node.id === "wallet") return null;

  const chain = chainData.find((c) => c.chainId === node.chainId);
  if (!chain) return null;

  return (
    <div className="absolute top-4 right-4 w-80 max-h-[80vh] overflow-y-auto bg-black/70 backdrop-blur-md border border-purple-500/30 rounded-2xl p-5 text-white font-mono z-50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold" style={{ color: node.color }}>
          {node.name}
        </h2>
        <button
          onClick={onClose}
          className="text-white/40 hover:text-white text-xl leading-none"
        >
          ×
        </button>
      </div>

      <div className="text-xs text-white/60 mb-4 space-y-1">
        <p>Transactions: <span className="text-white">{chain.txs.length}</span></p>
        <p>Total Volume: <span className="text-white">{chain.totalValueEth.toFixed(4)} ETH</span></p>
      </div>

      <div className="space-y-2">
        {chain.txs.slice(0, 15).map((tx) => (
          <a
            key={tx.hash}
            href={`https://etherscan.io/tx/${tx.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs bg-white/5 hover:bg-white/10 rounded-lg px-3 py-2 transition"
          >
            <p className="text-purple-300 truncate">{tx.hash.slice(0, 20)}...</p>
            <p className="text-white/40 mt-0.5">
              {(parseFloat(tx.value) / 1e18).toFixed(4)} ETH ·{" "}
              {new Date(parseInt(tx.timeStamp) * 1000).toLocaleDateString()}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
}
