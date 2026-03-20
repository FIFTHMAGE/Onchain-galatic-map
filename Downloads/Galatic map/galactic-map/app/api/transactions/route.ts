import { NextRequest, NextResponse } from "next/server";
import { fetchAllChains, buildGraphData } from "@/lib/etherscan";

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  if (!address) {
    return NextResponse.json({ error: "address required" }, { status: 400 });
  }

  try {
    const chainData = await fetchAllChains(address);
    const graph = buildGraphData(chainData, address);
    return NextResponse.json({ chainData, graph });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
