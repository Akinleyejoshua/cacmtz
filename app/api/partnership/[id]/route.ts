import { NextResponse } from "next/server";
import {
  getPartnershipById,
  updatePartnership,
  deletePartnership,
} from "../../services/partnership";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const partner = await getPartnershipById(id);
    if (!partner) {
      return NextResponse.json({ error: "Partner record not found" }, { status: 404 });
    }
    return NextResponse.json(partner);
  } catch (error) {
    console.error("Error fetching partner by ID:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updatePartnership(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Partner record not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, partner: updated });
  } catch (error: any) {
    console.error("Error updating partner:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update partner" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deletePartnership(id);
    if (!success) {
      return NextResponse.json({ error: "Partner record not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Partner record deleted" });
  } catch (error) {
    console.error("Error deleting partner:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
