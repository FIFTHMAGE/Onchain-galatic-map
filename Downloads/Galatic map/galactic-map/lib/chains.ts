export interface Chain {
  id: number;
  name: string;
  color: string;
  glowColor: string;
  symbol: string;
}

export const CHAINS: Chain[] = [
  {
    id: 1,
    name: "Ethereum",
    color: "#627eea",
    glowColor: "#3b5bdb",
    symbol: "ETH",
  },
  {
    id: 8453,
    name: "Base",
    color: "#0052ff",
    glowColor: "#0041cc",
    symbol: "ETH",
  },
  {
    id: 42161,
    name: "Arbitrum",
    color: "#28a0f0",
    glowColor: "#1a8cd8",
    symbol: "ETH",
  },
];

// Known bridge contract addresses (lowercase)
export const BRIDGE_CONTRACTS: Record<string, string> = {
  // Across Protocol
  "0x5c7bcd6e7de5423a257d81b442095a1a6ced35c5": "Across",
  "0xe35e9842fceaca96570b734083f4a58e8f7c5f2a": "Across",
  // Stargate
  "0x8731d54e9d02c286767d56ac03e8037c07e01e98": "Stargate",
  "0x45a01e4e04f14f7a4a6702c74187c5f6222033cd": "Stargate",
  // Hop Protocol
  "0xb8901acb165ed027e32754e0ffe830802919727f": "Hop",
  // Arbitrum bridge
  "0x8315177ab297ba92a06054ce80a67ed4dbd7ed3a": "Arbitrum Bridge",
  // Base bridge
  "0x49048044d57e1c92a77f79988d21fa8faf74e97e": "Base Bridge",
};
