import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();

  const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
  });

  try {
    const output = await replicate.run(
      "black-forest-labs/flux-1.1-pro",
      {
        input: {
          prompt,
          width: 1920,
          height: 1080,
          output_format: "webp",
          output_quality: 90,
        },
      }
    );

    // output is a URL string
    return NextResponse.json({ url: output });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Image generation failed" }, { status: 500 });
  }
}
