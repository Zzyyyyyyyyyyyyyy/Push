import "server-only";

import { supabaseService } from "@/lib/supabase/service";

export async function applyLastClick30d(
  verificationId: string,
  sessionId: string,
  attributedCreatorId: string | null,
) {
  const supabase = supabaseService();
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from("ai_verifications")
    .update({
      decision: "superseded",
      decision_reason: "superseded-by-last-click",
      superseded_by_verification_id: verificationId,
      superseded_at: new Date().toISOString(),
    })
    .eq("customer_session_id", sessionId)
    .neq("id", verificationId)
    .gte("created_at", cutoff)
    .is("superseded_by_verification_id", null);

  if (error) {
    throw new Error(`Failed to mark superseded verifications: ${error.message}`);
  }

  const { error: ownUpdateError } = await supabase
    .from("ai_verifications")
    .update({ attributed_creator_id: attributedCreatorId })
    .eq("id", verificationId);

  if (ownUpdateError) {
    throw new Error(
      `Failed to set attributed creator on verification: ${ownUpdateError.message}`,
    );
  }
}
