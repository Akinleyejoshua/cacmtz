export type PartnershipType = "Individual" | "Organization";

export type PartnershipSubmissionMethod = "web" | "mailto" | "whatsapp";

export type PartnershipStatus = "new" | "contacted" | "confirmed" | "archived";

export interface PartnershipAreaItem {
  id: string;
  title: string;
  category: "Welfare & Children" | "Projects & Outreach" | "Procurement" | "Ministry & Giving";
  description: string;
  icon: string;
}

export const PARTNERSHIP_AREAS: PartnershipAreaItem[] = [
  {
    id: "education-support",
    title: "Educational Support for Disadvantaged and Vulnerable Children",
    category: "Welfare & Children",
    description: "Providing school fees, books, uniforms, and educational mentorship to needy children.",
    icon: "🎓",
  },
  {
    id: "health-care",
    title: "Health Care Project Partners",
    category: "Welfare & Children",
    description: "Free medical outreaches, medications, health screenings, and hospital bill support.",
    icon: "🏥",
  },
  {
    id: "youth-development",
    title: "Youth Development Project Partners",
    category: "Projects & Outreach",
    description: "Vocational skills training, tech empowerment, leadership mentoring, and career support.",
    icon: "🚀",
  },
  {
    id: "church-planting",
    title: "Church Planting Project Partners",
    category: "Projects & Outreach",
    description: "Establishing new kingdom branches, missionary support, and community gospel mobilization.",
    icon: "⛪",
  },
  {
    id: "welfare-outreach",
    title: "Welfare Project Outreach Partners",
    category: "Welfare & Children",
    description: "Food distribution, shelter aid, clothing drives, and emergency relief for vulnerable families.",
    icon: "🍲",
  },
  {
    id: "procurement-bus",
    title: "Procurement of Bus Project Partners",
    category: "Procurement",
    description: "Acquiring ministry evangelism buses to transport souls, ministers, and crusade gear.",
    icon: "🚌",
  },
  {
    id: "procurement-crusade",
    title: "Procurement of Crusade Revival Project Partners",
    category: "Procurement",
    description: "Crusade stages, public address sound systems, lighting, and revival equipment.",
    icon: "📢",
  },
  {
    id: "procurement-ict-media",
    title: "Procurement of ICT / Media Project Partners",
    category: "Procurement",
    description: "Broadcast cameras, livestreaming gear, studio computers, and digital outreach tech.",
    icon: "💻",
  },
  {
    id: "vision-supporters",
    title: "Vision Supporters Partners with Tithe and Offering",
    category: "Ministry & Giving",
    description: "Dedicated covenant partners sustaining the spiritual and physical vision through regular giving.",
    icon: "🕊️",
  },
  {
    id: "general-support",
    title: "General Support and Others",
    category: "Ministry & Giving",
    description: "Flexible mission support applicable across all ongoing church kingdom projects.",
    icon: "🤝",
  },
];

export interface IPartnershipData {
  _id?: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  organization?: string;
  partnershipType: PartnershipType;
  areas: string[];
  frequency?: "One-time" | "Monthly" | "Quarterly" | "Yearly" | "Undecided";
  notes?: string;
  submissionMethod: PartnershipSubmissionMethod;
  status: PartnershipStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PartnershipSubmissionPayload {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  organization?: string;
  partnershipType: PartnershipType;
  areas: string[];
  frequency?: "One-time" | "Monthly" | "Quarterly" | "Yearly" | "Undecided";
  notes?: string;
  submissionMethod: PartnershipSubmissionMethod;
}

export interface PartnershipStatsData {
  total: number;
  newInquiries: number;
  contacted: number;
  confirmed: number;
  archived: number;
  individualCount: number;
  organizationCount: number;
  byMethod: {
    web: number;
    mailto: number;
    whatsapp: number;
  };
}
