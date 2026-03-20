import { EtherscanTx, ChainData, GraphData } from "@/types";
import { CHAINS, BRIDGE_CONTRACTS } from "./chains";

// Alchemy RPC URLs per chain — all use the same API key
const ALCHEMY_CHAIN_SLUG: Record<number, string> = {
  1:     "eth-mainnet",
  8453:  "base-mainnet",
  42161: "arb-mainnet",
};

// Etherscan-compatible fallback for Ethereum (still works fine)
const ETHERSCAN_BASE = "https://api.etherscan.io/api";

async function fetchAlchemyTransfers(
  chainId: number,
  address: string
): Promise<EtherscanTx[]> {
  const apiKey = process.env.ALCHEMY_API_KEY;
  if (!apiKey) {
    console.warn("Missing env var: ALCHEMY_API_KEY");
    return [];
  }

  const slug = ALCHEMY_CHAIN_SLUG[chainId];
  if (!slug) return [];

  const url = `https://${slug}.g.alchemy.com/v2/${apiKey}`;

  // Fetch transfers TO and FROM the address in parallel
  const [incoming, outgoing] = await Promise.all([
    alchemyTransferRequest(url, address, "to"),
    alchemyTransferRequest(url, address, "from"),
  ]);

  // Deduplicate by hash
  const seen = new Set<string>();
  const merged: EtherscanTx[] = [];
  for (const tx of [...incoming, ...outgoing]) {
    if (!seen.has(tx.hash)) {
      seen.add(tx.hash);
      merged.push(tx);
    }
  }

  return merged
    .sort((a, b) => parseInt(b.timeStamp) - parseInt(a.timeStamp))
    .slice(0, 100);
}

async function alchemyTransferRequest(
  url: string,
  address: string,
  direction: "to" | "from"
): Promise<EtherscanTx[]> {
  try {
    const body = {
      id: 1,
      jsonrpc: "2.0",
      method: "alchemy_getAssetTransfers",
      params: [
        {
          [direction === "to" ? "toAddress" : "fromAddress"]: address,
          category: ["external", "internal", "erc20", "erc721", "erc1155", "specialnft"],
          withMetadata: true,
          excludeZeroValue: false,
          maxCount: "0x64", // 100
          order: "desc",
        },
      ],
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      next: { revalidate: 60 },
    });

    const data = await res.json();
    if (data.error) {
      console.warn("Alchemy error:", data.error.message);
      return [];
    }

    // Map Alchemy transfer format to our EtherscanTx shape
    return (data.result?.transfers ?? []).map((t: any) => ({
      hash: t.hash,
      from: t.from,
      to: t.to ?? "",
      value: t.value ? String(Math.round(t.value * 1e18)) : "0",
      timeStamp: t.metadata?.blockTimestamp
        ? String(Math.floor(new Date(t.metadata.blockTimestamp).getTime() / 1000))
        : "0",
      blockNumber: t.blockNum ? String(parseInt(t.blockNum, 16)) : "0",
      gas: "0",
      gasUsed: "0",
      isError: "0",
      functionName: t.asset ?? "",
      contractAddress: t.rawContract?.address ?? "",
    })) as EtherscanTx[];
  } catch (e) {
    console.error("Alchemy fetch error:", e);
    return [];
  }
}

export async function fetchAllChains(address: string): Promise<ChainData[]> {
  return Promise.all(
    CHAINS.map(async (chain) => {
      const txs = await fetchAlchemyTransfers(chain.id, address);
      const totalValueEth = txs.reduce((sum, tx) => {
        const val = parseFloat(tx.value);
        if (isNaN(val) || val > 1e27) return sum;
        return sum + val / 1e18;
      }, 0);
      console.log(`[${chain.name}] ${txs.length} transfers`);
      return { chainId: chain.id, name: chain.name, color: chain.color, txs, totalValueEth } as ChainData;
    })
  );
}

export function buildGraphData(chainData: ChainData[], walletAddress: string): GraphData {
  const nodes = chainData.map((c) => ({
    id: `chain-${c.chainId}`,
    name: c.name,
    color: c.color,
    val: Math.max(10, Math.min(50, c.txs.length)),
    chainId: c.chainId,
    txCount: c.txs.length,
  }));

  nodes.push({
    id: "wallet",
    name: walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4),
    color: "#f59e0b",
    val: 20,
    chainId: 0,
    txCount: 0,
  });

  const links: GraphData["links"] = [];

  chainData.forEach((c) => {
    if (c.txs.length > 0) {
      links.push({ source: "wallet", target: `chain-${c.chainId}`, hash: "", value: c.totalValueEth, isBridge: false });
    }
  });

  chainData.forEach((c) => {
    c.txs.forEach((tx) => {
      const toAddr = tx.to?.toLowerCase();
      if (toAddr && BRIDGE_CONTRACTS[toAddr]) {
        const targetChain = chainData.find((other) => other.chainId !== c.chainId && other.txs.length > 0);
        if (targetChain) {
          links.push({
            source: `chain-${c.chainId}`,
            target: `chain-${targetChain.chainId}`,
            hash: tx.hash,
            value: parseFloat(tx.value) / 1e18,
            isBridge: true,
          });
        }
      }
    });
  });

  return { nodes, links };
}
