import { NextResponse } from "next/server";
import { getPartnershipStats } from "../../services/partnership";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getPartnershipStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error computing partnership stats:", error);
    return NextResponse.json(
      { error: "Failed to compute partnership stats" },
      { status: 500 }
    );
  }
}
