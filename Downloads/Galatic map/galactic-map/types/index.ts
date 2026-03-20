export interface EtherscanTx {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasUsed: string;
  isError: string;
  functionName: string;
  contractAddress: string;
}

export interface EtherscanResponse {
  status: string;
  message: string;
  result: EtherscanTx[];
}

export interface ChainData {
  chainId: number;
  name: string;
  color: string;
  txs: EtherscanTx[];
  totalValueEth: number;
}

export interface GraphNode {
  id: string;
  name: string;
  color: string;
  val: number; // node size
  chainId: number;
  txCount: number;
}

export interface GraphLink {
  source: string;
  target: string;
  hash: string;
  value: number;
  isBridge: boolean;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}
