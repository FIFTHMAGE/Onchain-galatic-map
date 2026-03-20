import { NextRequest, NextResponse } from "next/server";

const SLUGS: Record<string, string> = {
  "1":     "eth-mainnet",
  "8453":  "base-mainnet",
  "42161": "arb-mainnet",
};

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  const chainId = req.nextUrl.searchParams.get("chainId") || "8453";
  const apiKey = process.env.ALCHEMY_API_KEY;

  if (!address) return NextResponse.json({ error: "address required" }, { status: 400 });

  const slug = SLUGS[chainId];
  const url = `https://${slug}.g.alchemy.com/v2/${apiKey}`;

  const body = {
    id: 1,
    jsonrpc: "2.0",
    method: "alchemy_getAssetTransfers",
    params: [{ fromAddress: address, category: ["external", "internal", "erc20", "erc721", "erc1155", "specialnft"], maxCount: "0x5", order: "desc", withMetadata: true }],
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json({ slug, hasError: !!data.error, error: data.error, transferCount: data.result?.transfers?.length ?? 0, sample: data.result?.transfers?.[0] ?? null });
}
