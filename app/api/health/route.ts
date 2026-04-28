import { NextResponse } from "next/server";

/**
 * Lightweight health check for uptime monitors and post-deploy smoke tests.
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "company-builder-os",
    timestamp: new Date().toISOString(),
  });
}
