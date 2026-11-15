import { NextResponse } from "next/server";
import { createPartnership, getPartnerships } from "../services/partnership";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const doc = await createPartnership(body);
    return NextResponse.json(
      {
        success: true,
        message: "Your partnership form has been received with thanks! God bless you.",
        partnership: doc,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating partnership:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to submit partnership information.",
      },
      { status: 400 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const partnershipType = searchParams.get("type") || undefined;
    const area = searchParams.get("area") || undefined;
    const submissionMethod = searchParams.get("method") || undefined;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 20;

    const result = await getPartnerships({
      search,
      status,
      partnershipType,
      area,
      submissionMethod,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error fetching partnerships:", error);
    return NextResponse.json(
      { error: "Failed to fetch partnerships" },
      { status: 500 }
    );
  }
}
