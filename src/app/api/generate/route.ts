import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      restaurantName,
      dealDetails,
      tone,
      channel,
    }: {
      restaurantName: string;
      dealDetails: string;
      tone: string;
      channel: string;
    } = body;

    if (!restaurantName || !dealDetails) {
      return NextResponse.json(
        { error: "restaurantName and dealDetails are required." },
        { status: 400 }
      );
    }

    const prompt = `
You are an expert marketing copywriter specializing in restaurant offers and promotions.

Generate:
1) A short, high-impact deal title (max 60 characters)
2) A website-friendly description (2–3 sentences, focused on value)
3) A social media caption tailored for ${channel} in a ${tone} tone
4) 5–8 relevant hashtags in a single line

Restaurant: ${restaurantName}
Deal details: ${dealDetails}
Tone: ${tone}
Channel: ${channel}

Respond ONLY in JSON with this shape and nothing else:
{
  "title": "...",
  "description": "...",
  "caption": "...",
  "hashtags": "..."
}
`;

    const completion = await openai.chat.completions.create({
      // If gpt-4.1-mini isn't available on your account, use "gpt-4o-mini" or "gpt-3.5-turbo"
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content ?? "";

    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // fallback: try to extract a JSON block if the model added extra text
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error("Could not parse JSON from model response");
      }
    }

    return NextResponse.json({ result: parsed });
  } catch (err: any) {
    console.error("Error in /api/generate:", err);
    return NextResponse.json(
      { error: "Something went wrong generating copy." },
      { status: 500 }
    );
  }
}
