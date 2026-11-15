"use client";

import React, { useState, useEffect, useCallback } from "react";
import request from "@/app/utils/axios";
import styles from "./page.module.css";
import {
  IPartnershipData,
  PartnershipStatsData,
  PartnershipStatus,
  PARTNERSHIP_AREAS,
} from "@/app/types/partnership";
import {
  FaUserFriends,
  FaUser,
  FaBuilding,
  FaCheckCircle,
  FaClock,
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaTrash,
  FaEnvelope,
  FaWhatsapp,
  FaPhone,
  FaSync,
  FaExternalLinkAlt,
  FaPaperPlane,
} from "react-icons/fa";

export default function PartnershipManagerPage() {
  const [partners, setPartners] = useState<IPartnershipData[]>([]);
  const [stats, setStats] = useState<PartnershipStatsData>({
    total: 0,
    newInquiries: 0,
    contacted: 0,
    confirmed: 0,
    archived: 0,
    individualCount: 0,
    organizationCount: 0,
    byMethod: { web: 0, mailto: 0, whatsapp: 0 },
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<IPartnershipData | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [areaFilter, setAreaFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Fetch Data
  const fetchData = useCallback(async () => {
    try {
      setRefreshing(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (areaFilter !== "all") params.set("area", areaFilter);
      if (methodFilter !== "all") params.set("method", methodFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("limit", "100");

      const [listRes, statsRes]: any = await Promise.all([
        request.get(`/partnership?${params.toString()}`),
        request.get("/partnership/stats"),
      ]);

      if (listRes.data && Array.isArray(listRes.data.partners)) {
        setPartners(listRes.data.partners);
      }
      if (statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error("Error loading partnership data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, typeFilter, areaFilter, methodFilter, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Update Status
  const handleUpdateStatus = async (id: string, newStatus: PartnershipStatus) => {
    try {
      await request.patch(`/partnership/${id}`, { status: newStatus });
      setPartners((prev) =>
        prev.map((p) => (p._id === id ? { ...p, status: newStatus } : p))
      );
      if (selectedPartner && selectedPartner._id === id) {
        setSelectedPartner((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      // Refresh stats
      const statsRes: any = await request.get("/partnership/stats");
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    }
  };

  // Save Admin Notes
  const handleSaveAdminNote = async () => {
    if (!selectedPartner?._id) return;
    setSavingNote(true);
    try {
      await request.patch(`/partnership/${selectedPartner._id}`, {
        adminNotes: adminNoteInput,
      });
      setSelectedPartner((prev) =>
        prev ? { ...prev, adminNotes: adminNoteInput } : null
      );
      setPartners((prev) =>
        prev.map((p) =>
          p._id === selectedPartner._id ? { ...p, adminNotes: adminNoteInput } : p
        )
      );
      alert("Admin note saved successfully!");
    } catch (err) {
      console.error("Error saving note:", err);
      alert("Failed to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  // Delete Partner
  const handleDeletePartner = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the partner record for "${name}"?`)) {
      return;
    }
    try {
      await request.delete(`/partnership/${id}`);
      setPartners((prev) => prev.filter((p) => p._id !== id));
      if (selectedPartner?._id === id) setSelectedPartner(null);
      // Refresh stats
      const statsRes: any = await request.get("/partnership/stats");
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error("Error deleting partner:", err);
      alert("Failed to delete partner.");
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (partners.length === 0) {
      alert("No partner records to export.");
      return;
    }

    const headers = [
      "Full Name",
      "Type",
      "Organization",
      "Phone",
      "Email",
      "Address",
      "Frequency",
      "Areas Selected",
      "Submission Method",
      "Status",
      "Date",
    ];

    const rows = partners.map((p) => [
      `"${p.fullName}"`,
      `"${p.partnershipType}"`,
      `"${p.organization || ""}"`,
      `"${p.phone}"`,
      `"${p.email}"`,
      `"${p.address.replace(/"/g, '""')}"`,
      `"${p.frequency || ""}"`,
      `"${p.areas.join("; ")}"`,
      `"${p.submissionMethod}"`,
      `"${p.status}"`,
      `"${p.createdAt ? new Date(p.createdAt).toISOString() : ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `cacmtz_partners_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>
            <span>🤝</span>
            <span>Partnership Desk Manager</span>
          </h1>
          <p className={styles.subtitle}>
            Manage, follow up, and track brethren and organizations partnering with CAC Mount Zion Global Outreach.
          </p>
        </div>

        <div className={styles.actionsRow}>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={fetchData}
            disabled={refreshing}
            title="Refresh Records"
          >
            <FaSync className={refreshing ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={handleExportCSV}
            title="Export filtered records to CSV"
          >
            <FaDownload />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrap} style={{ color: "#8b5cf6" }}>
            <FaUserFriends />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValue}>{stats.total}</span>
            <span className={styles.statLabel}>Total Partners</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap} style={{ color: "#f59e0b" }}>
            <FaClock />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValue}>{stats.newInquiries}</span>
            <span className={styles.statLabel}>New / Pending</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap} style={{ color: "#3b82f6" }}>
            <FaUser />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValue}>{stats.individualCount}</span>
            <span className={styles.statLabel}>Individual Partners</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap} style={{ color: "#10b981" }}>
            <FaBuilding />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValue}>{stats.organizationCount}</span>
            <span className={styles.statLabel}>Organizations</span>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar */}
      <div className={styles.filterBar}>
        {/* Status Tabs */}
        <div className={styles.statusTabs}>
          {[
            { id: "all", label: "All Inquiries", count: stats.total },
            { id: "new", label: "New", count: stats.newInquiries },
            { id: "contacted", label: "Contacted", count: stats.contacted },
            { id: "confirmed", label: "Confirmed", count: stats.confirmed },
            { id: "archived", label: "Archived", count: stats.archived },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.statusTabBtn} ${
                statusFilter === tab.id ? styles.statusTabBtnActive : ""
              }`}
              onClick={() => setStatusFilter(tab.id)}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: "11px",
                  padding: "1px 6px",
                  borderRadius: "9999px",
                  background:
                    statusFilter === tab.id
                      ? "rgba(107, 70, 193, 0.5)"
                      : "rgba(255, 255, 255, 0.12)",
                  color: "#ffffff",
                }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Filter Controls Row */}
        <div className={styles.filterControlsRow}>
          {/* Search */}
          <input
            type="text"
            placeholder="Search by name, phone, email, organization, address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />

          {/* Area Filter */}
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className={styles.selectInput}
          >
            <option value="all">All Partnership Areas</option>
            {PARTNERSHIP_AREAS.map((a) => (
              <option key={a.id} value={a.title}>
                {a.title.slice(0, 38)}...
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={styles.selectInput}
            style={{ minWidth: "140px" }}
          >
            <option value="all">All Types</option>
            <option value="Individual">Individual</option>
            <option value="Organization">Organization</option>
          </select>

          {/* Submission Method Filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className={styles.selectInput}
            style={{ minWidth: "150px" }}
          >
            <option value="all">All Submission Channels</option>
            <option value="web">Web Portal</option>
            <option value="mailto">Device Email</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className={styles.tableContainer}>
        {loading ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "rgba(255, 255, 255, 0.6)" }}>
            Loading partner records...
          </div>
        ) : partners.length === 0 ? (
          <div className={styles.emptyNotice}>
            <div style={{ fontSize: "36px", marginBottom: "12px" }}>📋</div>
            <h3 style={{ margin: "0 0 6px 0", fontSize: "18px", color: "inherit" }}>
              No Partner Inquiries Found
            </h3>
            <p style={{ margin: 0, fontSize: "14px" }}>
              {searchQuery || statusFilter !== "all" || areaFilter !== "all"
                ? "Try clearing your filters to see more results."
                : "New partner registrations from the website will automatically appear here."}
            </p>
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date / Channel</th>
                <th>Partner</th>
                <th>Contact</th>
                <th>Areas Selected</th>
                <th>Frequency</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {partners.map((partner) => (
                <tr key={partner._id}>
                  {/* Date & Channel */}
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {partner.createdAt
                        ? new Date(partner.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "N/A"}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <span
                        className={`${styles.badgeMethod} ${
                          partner.submissionMethod === "web"
                            ? styles.methodWeb
                            : partner.submissionMethod === "mailto"
                            ? styles.methodMailto
                            : styles.methodWhatsapp
                        }`}
                      >
                        {partner.submissionMethod === "web" && <FaPaperPlane size={9} />}
                        {partner.submissionMethod === "mailto" && <FaEnvelope size={9} />}
                        {partner.submissionMethod === "whatsapp" && <FaWhatsapp size={9} />}
                        <span>
                          {partner.submissionMethod === "web"
                            ? "Web"
                            : partner.submissionMethod === "mailto"
                            ? "Mailto"
                            : "WhatsApp"}
                        </span>
                      </span>
                    </div>
                  </td>

                  {/* Partner */}
                  <td>
                    <div style={{ fontWeight: 700, color: "inherit" }}>
                      {partner.fullName}
                    </div>
                    <div className={styles.typeBadge}>
                      {partner.partnershipType}
                      {partner.organization && ` • ${partner.organization}`}
                    </div>
                  </td>

                  {/* Contact */}
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <a
                        href={`tel:${partner.phone}`}
                        style={{ color: "inherit", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
                      >
                        <FaPhone size={10} style={{ color: "#10b981" }} />
                        <span>{partner.phone}</span>
                      </a>
                      <a
                        href={`mailto:${partner.email}`}
                        style={{ color: "#a78bfa", textDecoration: "none", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 4 }}
                      >
                        <FaEnvelope size={10} />
                        <span>{partner.email}</span>
                      </a>
                    </div>
                  </td>

                  {/* Areas */}
                  <td>
                    <div style={{ maxWidth: 280 }}>
                      <span style={{ fontWeight: 600, fontSize: "12.5px" }}>
                        {partner.areas.length} Area{partner.areas.length > 1 ? "s" : ""}
                      </span>
                      <div
                        style={{
                          fontSize: "11.5px",
                          color: "rgba(255, 255, 255, 0.6)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {partner.areas.slice(0, 2).join(", ")}
                        {partner.areas.length > 2 && "..."}
                      </div>
                    </div>
                  </td>

                  {/* Frequency */}
                  <td>
                    <span style={{ fontSize: "13px", fontWeight: 500 }}>
                      {partner.frequency || "Monthly"}
                    </span>
                  </td>

                  {/* Status */}
                  <td>
                    <span
                      className={`${styles.badgeStatus} ${
                        partner.status === "new"
                          ? styles.statusNew
                          : partner.status === "contacted"
                          ? styles.statusContacted
                          : partner.status === "confirmed"
                          ? styles.statusConfirmed
                          : styles.statusArchived
                      }`}
                    >
                      {partner.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className={styles.rowActions} style={{ justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => {
                          setSelectedPartner(partner);
                          setAdminNoteInput(partner.adminNotes || "");
                        }}
                        title="View Full Profile & Notes"
                      >
                        <FaEye size={13} />
                      </button>

                      <a
                        href={`https://wa.me/${partner.phone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.iconBtn}
                        title="Open WhatsApp chat with partner"
                        style={{ color: "#10b981" }}
                      >
                        <FaWhatsapp size={14} />
                      </a>

                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() =>
                          handleDeletePartner(partner._id || "", partner.fullName)
                        }
                        title="Delete Record"
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selectedPartner && (
        <div
          className={styles.modalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPartner(null);
          }}
        >
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalSectionLabel}>
                  {selectedPartner.partnershipType} Partner
                </span>
                <h2 style={{ margin: "2px 0 6px 0", fontSize: "22px", fontWeight: 800 }}>
                  {selectedPartner.fullName}
                </h2>
                <span
                  className={`${styles.badgeStatus} ${
                    selectedPartner.status === "new"
                      ? styles.statusNew
                      : selectedPartner.status === "contacted"
                      ? styles.statusContacted
                      : selectedPartner.status === "confirmed"
                      ? styles.statusConfirmed
                      : styles.statusArchived
                  }`}
                >
                  Status: {selectedPartner.status}
                </span>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setSelectedPartner(null)}
              >
                ✕
              </button>
            </div>

            {/* Quick Contact & Action Bar */}
            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "20px",
                padding: "12px 14px",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "10px",
              }}
            >
              <a
                href={`tel:${selectedPartner.phone}`}
                className={styles.actionBtn}
                style={{ fontSize: "12.5px", padding: "6px 12px" }}
              >
                <FaPhone size={11} />
                <span>Call ({selectedPartner.phone})</span>
              </a>

              <a
                href={`mailto:${selectedPartner.email}?subject=${encodeURIComponent(
                  "CAC Mount Zion Partnership Desk - Greetings"
                )}`}
                className={styles.actionBtn}
                style={{ fontSize: "12.5px", padding: "6px 12px" }}
              >
                <FaEnvelope size={11} />
                <span>Email ({selectedPartner.email})</span>
              </a>

              <a
                href={`https://wa.me/${selectedPartner.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  `Grace and peace, ${selectedPartner.fullName}. Thank you for partnering with CAC Mount Zion Global Outreach!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.actionBtn}
                style={{ fontSize: "12.5px", padding: "6px 12px", color: "#34d399", borderColor: "rgba(52, 211, 153, 0.35)", background: "rgba(16, 185, 129, 0.1)" }}
              >
                <FaWhatsapp size={13} />
                <span>Message on WhatsApp</span>
              </a>
            </div>

            {/* Contact Information Section */}
            <div className={styles.modalSection}>
              <div className={styles.modalSectionLabel}>Contact & Location</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "13.5px" }}>
                <div>
                  <strong>Address / City:</strong>
                  <div>{selectedPartner.address}</div>
                </div>
                {selectedPartner.organization && (
                  <div>
                    <strong>Organization:</strong>
                    <div>{selectedPartner.organization}</div>
                  </div>
                )}
                <div>
                  <strong>Pledged Frequency:</strong>
                  <div>{selectedPartner.frequency || "Monthly"}</div>
                </div>
                <div>
                  <strong>Submission Channel:</strong>
                  <div>
                    {selectedPartner.submissionMethod === "web"
                      ? "Online Web Portal"
                      : selectedPartner.submissionMethod === "mailto"
                      ? "Device Email Client"
                      : "WhatsApp"}
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Areas */}
            <div className={styles.modalSection}>
              <div className={styles.modalSectionLabel}>
                Selected Partnership Areas ({selectedPartner.areas.length})
              </div>
              <div className={styles.areasListTag}>
                {selectedPartner.areas.map((a, i) => (
                  <span key={i} className={styles.areaItemPill}>
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {/* Partner Notes / Prayer Request */}
            {selectedPartner.notes && (
              <div className={styles.modalSection}>
                <div className={styles.modalSectionLabel}>Partner Message / Prayer Request</div>
                <div className={styles.modalNotesBox}>{selectedPartner.notes}</div>
              </div>
            )}

            {/* Status Changer */}
            <div className={styles.modalSection}>
              <div className={styles.modalSectionLabel}>Update Status</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(["new", "contacted", "confirmed", "archived"] as PartnershipStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      className={`${styles.actionBtn} ${
                        selectedPartner.status === st ? styles.actionBtnPrimary : ""
                      }`}
                      style={{ fontSize: "12px", padding: "6px 12px", textTransform: "capitalize" }}
                      onClick={() => handleUpdateStatus(selectedPartner._id || "", st)}
                    >
                      {selectedPartner.status === st && "✓ "}
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Admin Notes */}
            <div className={styles.modalSection}>
              <div className={styles.modalSectionLabel}>Internal Administrative Notes</div>
              <textarea
                rows={3}
                placeholder="Add private staff notes on follow-ups, calls, or partner commitments..."
                value={adminNoteInput}
                onChange={(e) => setAdminNoteInput(e.target.value)}
                className={styles.modalNotesBox}
                style={{ width: "100%", boxSizing: "border-box", fontFamily: "inherit" }}
              />
              <div style={{ marginTop: "8px", textAlign: "right" }}>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                  style={{ fontSize: "12.5px", padding: "6px 14px" }}
                  onClick={handleSaveAdminNote}
                  disabled={savingNote}
                >
                  <span>{savingNote ? "Saving..." : "Save Note"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
