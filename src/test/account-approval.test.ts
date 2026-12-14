import { describe, expect, it, vi } from "vitest";
import { confirmEmailOnApproval } from "@/lib/account-approval";

const userId = "7f0b69d4-2e50-4f0f-9590-c1581af0a1ae";

function makeClient(error: unknown = null) {
  const updateUserById = vi.fn().mockResolvedValue({ error });
  return { client: { auth: { admin: { updateUserById } } }, updateUserById };
}

describe("confirmEmailOnApproval", () => {
  it("confirms the member email when an administrator approves the account", async () => {
    const { client, updateUserById } = makeClient();

    await confirmEmailOnApproval(client, userId, "approved");

    expect(updateUserById).toHaveBeenCalledExactlyOnceWith(userId, { email_confirm: true });
  });

  it.each(["pending", "rejected"] as const)("does not confirm the email for a %s account", async (status) => {
    const { client, updateUserById } = makeClient();

    await confirmEmailOnApproval(client, userId, status);

    expect(updateUserById).not.toHaveBeenCalled();
  });

  it("fails approval when the email cannot be confirmed", async () => {
    const { client } = makeClient(new Error("Auth unavailable"));

    await expect(confirmEmailOnApproval(client, userId, "approved")).rejects.toThrow(
      "L’adresse e-mail n’a pas pu être confirmée. Le compte n’a pas été validé.",
    );
  });
});
