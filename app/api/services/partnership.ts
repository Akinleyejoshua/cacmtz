import dbConnect from "../db";
import Partnership, { IPartnershipDoc } from "../models/partnership";
import General from "../models/general";
import mongoose from "mongoose";
import {
  PartnershipSubmissionPayload,
  PartnershipStatus,
  PartnershipStatsData,
} from "@/app/types/partnership";

/**
 * Creates a new partner submission in the database.
 */
export async function createPartnership(payload: PartnershipSubmissionPayload) {
  await dbConnect();

  if (!payload.fullName || !payload.phone || !payload.email || !payload.address) {
    throw new Error("Full name, phone, email, and address are required.");
  }

  if (!Array.isArray(payload.areas) || payload.areas.length === 0) {
    throw new Error("Please select at least one partnership area.");
  }

  const doc = await Partnership.create({
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim().toLowerCase(),
    address: payload.address.trim(),
    organization: payload.organization?.trim() || "",
    partnershipType: payload.partnershipType || "Individual",
    areas: payload.areas,
    frequency: payload.frequency || "Monthly",
    notes: payload.notes?.trim() || "",
    submissionMethod: payload.submissionMethod || "web",
    status: "new",
  });

  // Attempt to notify church inbox
  try {
    const general: any = await General.findOne().lean();
    const churchEmail = general?.contactDetails?.email || "cackingdomzone@gmail.com";
    console.log(
      `[Partnership Desk] New partner registered: ${doc.fullName} (${doc.partnershipType}) via ${doc.submissionMethod}. Destination email: ${churchEmail}`
    );
  } catch (err) {
    console.error("[Partnership Desk] Notification log error:", err);
  }

  return doc.toObject();
}

/**
 * Retrieves a paginated list of partners with filtering and search.
 */
export async function getPartnerships(params: {
  search?: string;
  status?: string;
  partnershipType?: string;
  area?: string;
  submissionMethod?: string;
  page?: number;
  limit?: number;
}) {
  await dbConnect();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const query: any = {};

  if (params.status && params.status !== "all") {
    query.status = params.status;
  }

  if (params.partnershipType && params.partnershipType !== "all") {
    query.partnershipType = params.partnershipType;
  }

  if (params.submissionMethod && params.submissionMethod !== "all") {
    query.submissionMethod = params.submissionMethod;
  }

  if (params.area && params.area !== "all") {
    query.areas = params.area;
  }

  if (params.search && params.search.trim()) {
    const term = params.search.trim();
    query.$or = [
      { fullName: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
      { phone: { $regex: term, $options: "i" } },
      { organization: { $regex: term, $options: "i" } },
      { address: { $regex: term, $options: "i" } },
    ];
  }

  const [partners, total] = await Promise.all([
    Partnership.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Partnership.countDocuments(query),
  ]);

  return {
    partners,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/**
 * Retrieves a single partnership record by ID.
 */
export async function getPartnershipById(id: string) {
  await dbConnect();
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return await Partnership.findById(id).lean();
}

/**
 * Updates partnership status, admin notes, etc.
 */
export async function updatePartnership(
  id: string,
  update: {
    status?: PartnershipStatus;
    adminNotes?: string;
    notes?: string;
    frequency?: string;
  }
) {
  await dbConnect();
  if (!id || !mongoose.isValidObjectId(id)) return null;

  const updated = await Partnership.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  ).lean();

  return updated;
}

/**
 * Deletes a partnership record.
 */
export async function deletePartnership(id: string) {
  await dbConnect();
  if (!id || !mongoose.isValidObjectId(id)) return false;
  const res = await Partnership.findByIdAndDelete(id);
  return !!res;
}

/**
 * Computes dashboard statistics for partners.
 */
export async function getPartnershipStats(): Promise<PartnershipStatsData> {
  await dbConnect();

  const [
    total,
    newInquiries,
    contacted,
    confirmed,
    archived,
    individualCount,
    organizationCount,
    webCount,
    mailtoCount,
    whatsappCount,
  ] = await Promise.all([
    Partnership.countDocuments({}),
    Partnership.countDocuments({ status: "new" }),
    Partnership.countDocuments({ status: "contacted" }),
    Partnership.countDocuments({ status: "confirmed" }),
    Partnership.countDocuments({ status: "archived" }),
    Partnership.countDocuments({ partnershipType: "Individual" }),
    Partnership.countDocuments({ partnershipType: "Organization" }),
    Partnership.countDocuments({ submissionMethod: "web" }),
    Partnership.countDocuments({ submissionMethod: "mailto" }),
    Partnership.countDocuments({ submissionMethod: "whatsapp" }),
  ]);

  return {
    total,
    newInquiries,
    contacted,
    confirmed,
    archived,
    individualCount,
    organizationCount,
    byMethod: {
      web: webCount,
      mailto: mailtoCount,
      whatsapp: whatsappCount,
    },
  };
}
