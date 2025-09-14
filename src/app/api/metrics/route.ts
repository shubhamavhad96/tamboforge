import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(()=>null);
  // In a real app, send to a store/log. For demo, just echo success.
  return NextResponse.json({ ok: true, received: body ?? null });
}
