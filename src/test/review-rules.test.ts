import { describe, expect, it } from "vitest";
import { isIndependentReview } from "@/lib/review-rules";

describe("independent review rules", () => {
  it("blocks an account reviewer from approving their own account", () => {
    expect(isIndependentReview("reviewer-123", "reviewer-123")).toBe(false);
  });

  it("allows an account reviewer to review another account", () => {
    expect(isIndependentReview("reviewer-123", "member-456")).toBe(true);
  });

  it("blocks a request reviewer from approving their own leave", () => {
    expect(isIndependentReview("reviewer-123", "reviewer-123")).toBe(false);
  });

  it("allows a request reviewer to review another employee's request", () => {
    expect(isIndependentReview("reviewer-123", "employee-456")).toBe(true);
  });
});
