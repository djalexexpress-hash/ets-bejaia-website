export type AccountReviewStatus = "pending" | "approved" | "rejected";

interface EmailConfirmationClient {
  auth: {
    admin: {
      updateUserById: (
        userId: string,
        attributes: { email_confirm: true },
      ) => Promise<{ error: unknown }>;
    };
  };
}

export async function confirmEmailOnApproval(
  client: EmailConfirmationClient,
  userId: string,
  status: AccountReviewStatus,
): Promise<void> {
  if (status !== "approved") return;

  const { error } = await client.auth.admin.updateUserById(userId, { email_confirm: true });
  if (error) {
    throw new Error("L’adresse e-mail n’a pas pu être confirmée. Le compte n’a pas été validé.");
  }
}
