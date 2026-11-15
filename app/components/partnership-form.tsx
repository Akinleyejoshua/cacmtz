"use client";

import React, { useState } from "react";
import styles from "./partnership-form.module.css";
import request from "@/app/utils/axios";
import {
  PARTNERSHIP_AREAS,
  PartnershipType,
  PartnershipSubmissionPayload,
  PartnershipSubmissionMethod,
} from "@/app/types/partnership";
import {
  FaCheck,
  FaUser,
  FaBuilding,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaWhatsapp,
  FaCopy,
  FaHandsHelping,
  FaChevronRight,
  FaChevronLeft,
} from "react-icons/fa";

interface PartnershipFormProps {
  churchEmail?: string;
  churchPhone?: string;
  onSuccess?: () => void;
}

export default function PartnershipForm({
  churchEmail = "cackingdomzone@gmail.com",
  churchPhone = "+2348036138443",
  onSuccess,
}: PartnershipFormProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    organization: "",
    partnershipType: "Individual" as PartnershipType,
    areas: [] as string[],
    frequency: "Monthly" as "One-time" | "Monthly" | "Quarterly" | "Yearly" | "Undecided",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedMethod, setSubmittedMethod] = useState<PartnershipSubmissionMethod>("web");
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Validation
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = "Full name is required";
    if (!formData.phone.trim()) errs.phone = "Phone number is required";
    if (!formData.email.trim()) {
      errs.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    if (!formData.address.trim()) errs.address = "Address / Location is required";
    if (formData.partnershipType === "Organization" && !formData.organization.trim()) {
      errs.organization = "Organization / Company name is required";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (formData.areas.length === 0) {
      errs.areas = "Please select at least one partnership project area";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 1 -> Step 2
  const handleProceedToStep2 = () => {
    if (validateStep1()) {
      setCurrentStep(2);
      window.scrollTo({ top: 300, behavior: "smooth" });
    }
  };

  // Step 2 -> Step 3
  const handleProceedToStep3 = () => {
    if (validateStep2()) {
      setCurrentStep(3);
      window.scrollTo({ top: 300, behavior: "smooth" });
    }
  };

  // Area toggle
  const toggleArea = (title: string) => {
    setFormData((prev) => {
      const exists = prev.areas.includes(title);
      const newAreas = exists
        ? prev.areas.filter((a) => a !== title)
        : [...prev.areas, title];
      return { ...prev, areas: newAreas };
    });
    if (errors.areas) {
      setErrors((prev) => ({ ...prev, areas: "" }));
    }
  };

  const handleSelectAllAreas = () => {
    if (formData.areas.length === PARTNERSHIP_AREAS.length) {
      setFormData((prev) => ({ ...prev, areas: [] }));
    } else {
      setFormData((prev) => ({
        ...prev,
        areas: PARTNERSHIP_AREAS.map((a) => a.title),
      }));
    }
  };

  // Universal Database Submission Helper
  const persistToDatabase = async (method: PartnershipSubmissionMethod) => {
    const payload: PartnershipSubmissionPayload = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim().toLowerCase(),
      address: formData.address.trim(),
      organization: formData.organization.trim(),
      partnershipType: formData.partnershipType,
      areas: formData.areas,
      frequency: formData.frequency,
      notes: formData.notes.trim(),
      submissionMethod: method,
    };

    const res = await request.post("/partnership", payload);
    return res.data;
  };

  // Channel 1: Web Submit
  const handleWebSubmit = async () => {
    setSubmitting(true);
    setApiError(null);
    try {
      await persistToDatabase("web");
      setSubmittedMethod("web");
      setCurrentStep(4);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error("Web submit error:", err);
      setApiError(
        err?.response?.data?.error ||
          "An error occurred while submitting your partnership form. Please try again or use the device email option."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Channel 2: Device Email (mailto)
  const handleMailtoSubmit = async () => {
    setSubmitting(true);
    setApiError(null);

    // 1. Persist to church database first
    try {
      await persistToDatabase("mailto");
    } catch (err) {
      console.warn("Background persist failed, proceeding with native mailto:", err);
    }

    // 2. Open Device Native Mail Client
    const subject = `Partnership Desk Submission: ${formData.fullName} (${formData.partnershipType})`;
    const bodyLines = [
      `Dear CAC Mount Zion Leadership & Partnership Desk,`,
      ``,
      `I am pleased to partner with the Global Kingdom Outreach vision. Below are my registration details:`,
      ``,
      `----------------------------------------`,
      `PARTNERSHIP REGISTRATION DETAILS`,
      `----------------------------------------`,
      `Full Name: ${formData.fullName}`,
      `Phone Number: ${formData.phone}`,
      `Email Address: ${formData.email}`,
      `Physical Address / Location: ${formData.address}`,
      formData.organization ? `Organization: ${formData.organization}` : null,
      `Partnership Type: ${formData.partnershipType}`,
      `Giving Frequency: ${formData.frequency}`,
      ``,
      `SELECTED PARTNERSHIP AREAS (${formData.areas.length}):`,
      ...formData.areas.map((area, idx) => `  ${idx + 1}. ${area}`),
      ``,
      formData.notes ? `Additional Notes / Prayer Request:\n${formData.notes}\n` : null,
      `Date: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
      `----------------------------------------`,
      ``,
      `Looking forward to partnering in God's vineyard.`,
      ``,
      `Warm regards,`,
      `${formData.fullName}`,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const mailtoUrl = `mailto:${encodeURIComponent(churchEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines)}`;

    setSubmittedMethod("mailto");
    setSubmitting(false);
    setCurrentStep(4);
    if (onSuccess) onSuccess();

    // Trigger device email client
    window.location.href = mailtoUrl;
  };

  // Channel 3: WhatsApp Submit
  const handleWhatsAppSubmit = async () => {
    setSubmitting(true);
    setApiError(null);

    // 1. Persist to church database first
    try {
      await persistToDatabase("whatsapp");
    } catch (err) {
      console.warn("Background persist failed, proceeding with WhatsApp:", err);
    }

    // 2. Open WhatsApp
    const cleanPhone = churchPhone.replace(/[^0-9]/g, "");
    const waText = [
      `*CAC Mount Zion - Partnership Desk Registration* 🤝`,
      ``,
      `*Full Name:* ${formData.fullName}`,
      `*Phone:* ${formData.phone}`,
      `*Email:* ${formData.email}`,
      `*Location/Address:* ${formData.address}`,
      formData.organization ? `*Organization:* ${formData.organization}` : null,
      `*Type:* ${formData.partnershipType}`,
      `*Frequency:* ${formData.frequency}`,
      ``,
      `*Selected Partnership Areas (${formData.areas.length}):*`,
      ...formData.areas.map((area, idx) => `• ${area}`),
      ``,
      formData.notes ? `*Notes:* ${formData.notes}\n` : null,
      `_God bless CAC Mount Zion Global Kingdom Outreach!_`,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waText)}`;

    setSubmittedMethod("whatsapp");
    setSubmitting(false);
    setCurrentStep(4);
    if (onSuccess) onSuccess();

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  // Summary Copy
  const handleCopySummary = () => {
    const text = [
      `CAC Mount Zion Partnership Desk Registration`,
      `Name: ${formData.fullName}`,
      `Type: ${formData.partnershipType}`,
      `Phone: ${formData.phone}`,
      `Email: ${formData.email}`,
      `Address: ${formData.address}`,
      formData.organization ? `Organization: ${formData.organization}` : "",
      `Areas: ${formData.areas.join(", ")}`,
      `Frequency: ${formData.frequency}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 3000);
    }
  };

  const handleResetForm = () => {
    setFormData({
      fullName: "",
      phone: "",
      email: "",
      address: "",
      organization: "",
      partnershipType: "Individual",
      areas: [],
      frequency: "Monthly",
      notes: "",
    });
    setErrors({});
    setApiError(null);
    setCurrentStep(1);
  };

  return (
    <div className={styles.formCard}>
      {/* Step Indicator Bar */}
      {currentStep < 4 && (
        <div className={styles.stepBar} role="navigation" aria-label="Form Steps">
          <button
            type="button"
            className={`${styles.stepItem} ${
              currentStep === 1
                ? styles.stepItemActive
                : currentStep > 1
                ? styles.stepItemDone
                : ""
            }`}
            onClick={() => setCurrentStep(1)}
          >
            <div className={styles.stepCircle}>{currentStep > 1 ? "✓" : "1"}</div>
            <span className={styles.stepLabel}>Contact Details</span>
          </button>

          <button
            type="button"
            className={`${styles.stepItem} ${
              currentStep === 2
                ? styles.stepItemActive
                : currentStep > 2
                ? styles.stepItemDone
                : ""
            }`}
            onClick={() => {
              if (validateStep1()) setCurrentStep(2);
            }}
          >
            <div className={styles.stepCircle}>{currentStep > 2 ? "✓" : "2"}</div>
            <span className={styles.stepLabel}>Partnership Areas</span>
          </button>

          <button
            type="button"
            className={`${styles.stepItem} ${
              currentStep === 3 ? styles.stepItemActive : ""
            }`}
            onClick={() => {
              if (validateStep1() && validateStep2()) setCurrentStep(3);
            }}
          >
            <div className={styles.stepCircle}>3</div>
            <span className={styles.stepLabel}>Confirm & Submit</span>
          </button>
        </div>
      )}

      {/* STEP 1: PERSONAL & CONTACT INFORMATION */}
      {currentStep === 1 && (
        <div>
          <div className={styles.phaseHeader}>
            <h2 className={styles.phaseTitle}>Step 1: Your Contact Information</h2>
            <p className={styles.phaseDesc}>
              Please provide your personal or organizational contact information so our ministry can connect with you.
            </p>
          </div>

          {/* Individual vs Organization Selector */}
          <div className={styles.typeToggleWrapper}>
            <button
              type="button"
              className={`${styles.typeBtn} ${
                formData.partnershipType === "Individual" ? styles.typeBtnActive : ""
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, partnershipType: "Individual" }))
              }
            >
              <FaUser />
              <span>Individual Partner</span>
            </button>

            <button
              type="button"
              className={`${styles.typeBtn} ${
                formData.partnershipType === "Organization" ? styles.typeBtnActive : ""
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, partnershipType: "Organization" }))
              }
            >
              <FaBuilding />
              <span>Organization / Ministry</span>
            </button>
          </div>

          <div className={styles.formGrid}>
            {/* Full Name */}
            <div>
              <label className={styles.label}>
                <span>
                  {formData.partnershipType === "Organization"
                    ? "Contact Person's Full Name"
                    : "Full Name"}
                  <span className={styles.requiredTag}>*</span>
                </span>
              </label>
              <input
                type="text"
                placeholder="e.g. John Doe / Pastor Grace Olu"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, fullName: e.target.value }))
                }
                className={`${styles.input} ${errors.fullName ? styles.inputError : ""}`}
              />
              {errors.fullName && <span className={styles.errorText}>{errors.fullName}</span>}
            </div>

            {/* Phone */}
            <div>
              <label className={styles.label}>
                <span>
                  Phone Number (WhatsApp Preferred)
                  <span className={styles.requiredTag}>*</span>
                </span>
              </label>
              <input
                type="tel"
                placeholder="e.g. +234 803 123 4567"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                className={`${styles.input} ${errors.phone ? styles.inputError : ""}`}
              />
              {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
            </div>

            {/* Email */}
            <div>
              <label className={styles.label}>
                <span>
                  Email Address
                  <span className={styles.requiredTag}>*</span>
                </span>
              </label>
              <input
                type="email"
                placeholder="e.g. name@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
              />
              {errors.email && <span className={styles.errorText}>{errors.email}</span>}
            </div>

            {/* Organization / Ministry */}
            <div>
              <label className={styles.label}>
                <span>
                  Organization / Ministry Name
                  {formData.partnershipType === "Organization" ? (
                    <span className={styles.requiredTag}>*</span>
                  ) : (
                    <span className={styles.optionalTag}>(Optional)</span>
                  )}
                </span>
              </label>
              <input
                type="text"
                placeholder="e.g. Grace Foundation / Zion Fellowship"
                value={formData.organization}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, organization: e.target.value }))
                }
                className={`${styles.input} ${
                  errors.organization ? styles.inputError : ""
                }`}
              />
              {errors.organization && (
                <span className={styles.errorText}>{errors.organization}</span>
              )}
            </div>

            {/* Physical Address */}
            <div className={styles.formGroupFull}>
              <label className={styles.label}>
                <span>
                  Physical Address / City & Country
                  <span className={styles.requiredTag}>*</span>
                </span>
              </label>
              <input
                type="text"
                placeholder="e.g. Ojodu, Lagos, Nigeria / London, United Kingdom"
                value={formData.address}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, address: e.target.value }))
                }
                className={`${styles.input} ${errors.address ? styles.inputError : ""}`}
              />
              {errors.address && (
                <span className={styles.errorText}>{errors.address}</span>
              )}
            </div>
          </div>

          <div className={styles.formNavRow} style={{ justifyContent: "flex-end" }}>
            <button
              type="button"
              className={styles.nextBtn}
              onClick={handleProceedToStep2}
            >
              <span>Continue to Partnership Areas</span>
              <FaChevronRight style={{ marginLeft: 6 }} size={12} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: AREAS OF PARTNERSHIP */}
      {currentStep === 2 && (
        <div>
          <div className={styles.phaseHeader}>
            <h2 className={styles.phaseTitle}>Step 2: Choose Your Partnership Areas</h2>
            <p className={styles.phaseDesc}>
              Select the project outreaches you are called to support. You can select multiple areas.
            </p>
          </div>

          <div className={styles.areasCounterRow}>
            <span className={styles.areasCounterBadge}>
              {formData.areas.length} of {PARTNERSHIP_AREAS.length} Selected
            </span>
            <button
              type="button"
              className={styles.selectAllBtn}
              onClick={handleSelectAllAreas}
            >
              {formData.areas.length === PARTNERSHIP_AREAS.length
                ? "Deselect All"
                : "Select All 10 Areas"}
            </button>
          </div>

          {errors.areas && <span className={styles.errorText}>{errors.areas}</span>}

          {/* 10 Areas Grid */}
          <div className={styles.areasGrid}>
            {PARTNERSHIP_AREAS.map((item) => {
              const isSelected = formData.areas.includes(item.title);
              return (
                <div
                  key={item.id}
                  className={`${styles.areaCard} ${
                    isSelected ? styles.areaCardSelected : ""
                  }`}
                  onClick={() => toggleArea(item.title)}
                  role="checkbox"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleArea(item.title);
                    }
                  }}
                >
                  <span className={styles.areaIcon}>{item.icon}</span>
                  <div className={styles.areaContent}>
                    <span className={styles.areaCategory}>{item.category}</span>
                    <h3 className={styles.areaTitle}>{item.title}</h3>
                    <p className={styles.areaDescription}>{item.description}</p>
                  </div>
                  <div className={styles.areaCheckmark}>
                    {isSelected && <FaCheck size={10} />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Frequency & Additional Notes */}
          <div className={styles.formGrid}>
            <div>
              <label className={styles.label}>
                <span>Anticipated Giving Frequency</span>
              </label>
              <select
                value={formData.frequency}
                onChange={(e: any) =>
                  setFormData((prev) => ({ ...prev, frequency: e.target.value }))
                }
                className={styles.select}
              >
                <option value="Monthly">Monthly Partnership</option>
                <option value="Quarterly">Quarterly Partnership</option>
                <option value="Yearly">Yearly (Annual) Covenant</option>
                <option value="One-time">One-time Project Grant</option>
                <option value="Undecided">Undecided / As Led by Spirit</option>
              </select>
            </div>

            <div>
              <label className={styles.label}>
                <span>Brief Note / Prayer Request <span className={styles.optionalTag}>(Optional)</span></span>
              </label>
              <input
                type="text"
                placeholder="e.g. Standing with the ministry for youth missions"
                value={formData.notes}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, notes: e.target.value }))
                }
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.formNavRow}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setCurrentStep(1)}
            >
              <FaChevronLeft style={{ marginRight: 6 }} size={12} />
              <span>Back to Step 1</span>
            </button>

            <button
              type="button"
              className={styles.nextBtn}
              onClick={handleProceedToStep3}
            >
              <span>Review & Submit Options</span>
              <FaChevronRight style={{ marginLeft: 6 }} size={12} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & SUBMISSION CHANNELS */}
      {currentStep === 3 && (
        <div>
          <div className={styles.phaseHeader}>
            <h2 className={styles.phaseTitle}>Step 3: Confirm & Choose Submission Method</h2>
            <p className={styles.phaseDesc}>
              Review your information below. All submissions are automatically saved to our church database, and you can also send directly from your device via Email or WhatsApp.
            </p>
          </div>

          {/* Review Box */}
          <div className={styles.reviewBox}>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Partner Name:</span>
              <span className={styles.reviewValue}>{formData.fullName}</span>
            </div>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Partner Type:</span>
              <span className={styles.reviewValue}>{formData.partnershipType}</span>
            </div>
            {formData.organization && (
              <div className={styles.reviewRow}>
                <span className={styles.reviewLabel}>Organization:</span>
                <span className={styles.reviewValue}>{formData.organization}</span>
              </div>
            )}
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Phone:</span>
              <span className={styles.reviewValue}>{formData.phone}</span>
            </div>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Email:</span>
              <span className={styles.reviewValue}>{formData.email}</span>
            </div>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Address:</span>
              <span className={styles.reviewValue}>{formData.address}</span>
            </div>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>Frequency:</span>
              <span className={styles.reviewValue}>{formData.frequency}</span>
            </div>
            <div className={styles.reviewRow}>
              <span className={styles.reviewLabel}>
                Selected Areas ({formData.areas.length}):
              </span>
              <div className={styles.reviewAreasList}>
                {formData.areas.map((a, i) => (
                  <span key={i} className={styles.reviewAreaTag}>
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {apiError && (
            <div
              style={{
                background: "rgba(244, 63, 94, 0.15)",
                border: "1px solid rgba(244, 63, 94, 0.4)",
                padding: "12px 16px",
                borderRadius: "10px",
                color: "#fda4af",
                fontSize: "13.5px",
                marginBottom: "20px",
              }}
            >
              {apiError}
            </div>
          )}

          {/* Submission Action Buttons */}
          <div className={styles.submissionChannelsGrid}>
            {/* 1. Direct Web Submit (Primary) */}
            <button
              type="button"
              className={styles.submitBtnPrimary}
              onClick={handleWebSubmit}
              disabled={submitting}
            >
              <FaPaperPlane />
              <span>{submitting ? "Submitting Registration..." : "Submit Online Directly"}</span>
            </button>

            {/* 2. Device Mailto Client */}
            <button
              type="button"
              className={styles.channelBtnMailto}
              onClick={handleMailtoSubmit}
              disabled={submitting}
              title="Saves to church database and opens your device email app"
            >
              <FaEnvelope size={15} />
              <span>Submit via Device Email (Mailto)</span>
            </button>

            {/* 3. Device WhatsApp */}
            <button
              type="button"
              className={styles.channelBtnWhatsapp}
              onClick={handleWhatsAppSubmit}
              disabled={submitting}
              title="Saves to church database and sends via WhatsApp"
            >
              <FaWhatsapp size={16} />
              <span>Submit via WhatsApp DM</span>
            </button>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              textAlign: "center",
              margin: "0 0 16px 0",
            }}
          >
            🔒 All submissions are securely captured in our church outreach system regardless of the option you choose.
          </p>

          <div className={styles.formNavRow}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setCurrentStep(2)}
              disabled={submitting}
            >
              <FaChevronLeft style={{ marginRight: 6 }} size={12} />
              <span>Back to Edit Areas</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS CONFIRMATION */}
      {currentStep === 4 && (
        <div className={styles.successCard}>
          <div className={styles.successIconBadge}>
            <FaHandsHelping />
          </div>

          <h2 className={styles.successTitle}>Welcome to the Partnership Family!</h2>
          <p className={styles.successDesc}>
            Thank you, <strong>{formData.fullName}</strong>. Your commitment to taking the ministry outreach farther is deeply appreciated. Our leadership team has received your registration.
          </p>

          <div className={styles.successDetailsCard}>
            <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "1px" }}>
              Submission Summary
            </div>
            <div style={{ fontSize: "14px", color: "#ffffff", fontWeight: 600, marginBottom: "4px" }}>
              {formData.fullName} ({formData.partnershipType})
            </div>
            <div style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "8px" }}>
              {formData.areas.length} Area{formData.areas.length > 1 ? "s" : ""} selected • {formData.frequency}
            </div>
            <div style={{ fontSize: "12px", color: "#10b981", display: "flex", alignItems: "center", gap: 6 }}>
              <FaCheck size={11} />
              <span>
                Delivered & Captured via {submittedMethod === "web" ? "Online Portal" : submittedMethod === "mailto" ? "Device Email" : "WhatsApp"}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={handleCopySummary}
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <FaCopy />
              <span>{copiedSummary ? "Copied!" : "Copy Summary"}</span>
            </button>

            <button
              type="button"
              className={styles.resetBtn}
              onClick={handleResetForm}
            >
              <span>Submit Another Partner</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
