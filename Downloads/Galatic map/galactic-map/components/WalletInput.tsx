"use client";

import { useState } from "react";

interface Props {
  onSubmit: (address: string) => void;
  loading: boolean;
}

export default function WalletInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed.length === 42 && trimmed.startsWith("0x")) {
      onSubmit(trimmed);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center gap-4 w-full max-w-xl"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter wallet address (0x...)"
        className="w-full px-5 py-3 rounded-xl bg-white/5 border border-purple-500/30 text-white placeholder-white/30 font-mono text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || value.length !== 42}
        className="px-8 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-mono text-sm font-bold tracking-widest uppercase transition"
      >
        {loading ? "Mapping Galaxy..." : "Launch Map"}
      </button>
    </form>
  );
}
