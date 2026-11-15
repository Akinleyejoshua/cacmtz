import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPartnershipDoc extends Document {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  organization?: string;
  partnershipType: "Individual" | "Organization";
  areas: string[];
  frequency?: string;
  notes?: string;
  submissionMethod: "web" | "mailto" | "whatsapp";
  status: "new" | "contacted" | "confirmed" | "archived";
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PartnershipSchema: Schema<IPartnershipDoc> = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
    organization: { type: String, required: false, trim: true, default: "" },
    partnershipType: {
      type: String,
      enum: ["Individual", "Organization"],
      default: "Individual",
      required: true,
    },
    areas: {
      type: [String],
      required: true,
      validate: {
        validator: function (v: string[]) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "Please select at least one partnership area.",
      },
    },
    frequency: {
      type: String,
      enum: ["One-time", "Monthly", "Quarterly", "Yearly", "Undecided"],
      default: "Monthly",
    },
    notes: { type: String, required: false, default: "" },
    submissionMethod: {
      type: String,
      enum: ["web", "mailto", "whatsapp"],
      default: "web",
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "confirmed", "archived"],
      default: "new",
      required: true,
    },
    adminNotes: { type: String, required: false, default: "" },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast searching, filtering, and admin dashboard metrics
PartnershipSchema.index({ createdAt: -1 });
PartnershipSchema.index({ status: 1, createdAt: -1 });
PartnershipSchema.index({ partnershipType: 1 });
PartnershipSchema.index({ submissionMethod: 1 });
PartnershipSchema.index({ email: 1 });
PartnershipSchema.index({ fullName: "text", email: "text", phone: "text", organization: "text" });

const Partnership: Model<IPartnershipDoc> =
  (mongoose.models.Partnership as Model<IPartnershipDoc>) ||
  mongoose.model<IPartnershipDoc>("Partnership", PartnershipSchema);

export default Partnership;
