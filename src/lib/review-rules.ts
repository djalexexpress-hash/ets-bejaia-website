export function isIndependentReview(reviewerId: string, targetUserId: string): boolean {
  return reviewerId !== targetUserId;
}
