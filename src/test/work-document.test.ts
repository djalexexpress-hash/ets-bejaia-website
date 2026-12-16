import { describe, expect, it } from "vitest";
import { canDownloadWorkDocument } from "@/lib/work-document";

const userId = "7f0b69d4-2e50-4f0f-9590-c1581af0a1ae";
const approvedWork = { user_id: userId, request_type: "work_certificate", status: "approved" };

describe("Approved work documents", () => {
  it("allows the owner and an authorized reviewer", () => {
    expect(canDownloadWorkDocument(approvedWork, userId)).toBe(true);
    expect(canDownloadWorkDocument(approvedWork, "5c7b6aa5-6888-46f5-96c2-a66d60a0f50f", true)).toBe(true);
  });

  it("refuses another member, a pending request, or a leave request", () => {
    expect(canDownloadWorkDocument(approvedWork, "5c7b6aa5-6888-46f5-96c2-a66d60a0f50f")).toBe(false);
    expect(canDownloadWorkDocument({ ...approvedWork, status: "in_review" }, userId)).toBe(false);
    expect(canDownloadWorkDocument({ ...approvedWork, request_type: "leave" }, userId)).toBe(false);
  });
});
