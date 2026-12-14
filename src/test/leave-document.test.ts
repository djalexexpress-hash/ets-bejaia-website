import { describe, expect, it } from "vitest";
import { canDownloadLeaveDocument, createLeaveDocument, leaveDurationDays } from "@/lib/leave-document";

const userId = "7f0b69d4-2e50-4f0f-9590-c1581af0a1ae";
const approvedLeave = { user_id: userId, request_type: "leave", status: "approved" };

describe("Approved leave documents", () => {
  it("allows the owner to download an approved leave request", () => {
    expect(canDownloadLeaveDocument(approvedLeave, userId)).toBe(true);
  });

  it("refuses another member, a pending request, or a work certificate", () => {
    expect(canDownloadLeaveDocument(approvedLeave, "5c7b6aa5-6888-46f5-96c2-a66d60a0f50f")).toBe(false);
    expect(canDownloadLeaveDocument({ ...approvedLeave, status: "in_review" }, userId)).toBe(false);
    expect(canDownloadLeaveDocument({ ...approvedLeave, request_type: "work_certificate" }, userId)).toBe(false);
  });

  it("counts both the first and last day in the leave duration", () => {
    expect(leaveDurationDays("2026-12-20", "2026-12-20")).toBe(1);
    expect(leaveDurationDays("2026-12-20", "2026-12-24")).toBe(5);
  });

  it("rejects a leave period whose end precedes its start", () => {
    expect(() => leaveDurationDays("2026-12-24", "2026-12-20")).toThrow("invalide");
  });

  it("generates a non-empty PDF document", async () => {
    const bytes = await createLeaveDocument({
      id: "c8a72cf8-4c9a-4d43-a87c-0d03585af2e8",
      userId,
      email: "membre@etuc-chlef.dz",
      startDate: "2026-12-20",
      endDate: "2026-12-24",
      approvedAt: "2026-12-14T20:44:00Z",
    });

    expect(bytes.length).toBeGreaterThan(1000);
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  });
});
