import { z } from "zod";

import { ApiError, apiResponse, requireMutation } from "~/lib/api";
import { createClient } from "~/lib/supabase/server";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

const accountUpdate = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("profile"),
    name: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("password"),
    currentPassword: z.string().min(1).max(128),
    password: z.string().min(8).max(128),
  }),
]);

export function PATCH(request: Request) {
  return apiResponse(async () => {
    requireMutation(request);

    const parsed = accountUpdate.safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Check your details and try again.");

    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user)
      throw new ApiError("Please sign in to continue.", 401);

    const update = parsed.data;
    if (update.action === "profile") {
      const { error: updateError } = await supabase.auth.updateUser({
        data: { full_name: update.name },
      });
      if (updateError)
        throw new ApiError("Unable to save your name. Please try again.");

      invalidateWorkspace();
      return { name: update.name };
    }

    if (!data.user.email)
      throw new ApiError("Password updates are unavailable for this account.");
    if (update.currentPassword === update.password)
      throw new ApiError("Choose a different password.");

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: data.user.email,
      password: update.currentPassword,
    });
    if (signInError) throw new ApiError("Your current password is incorrect.");

    const { error: passwordError } = await supabase.auth.updateUser({
      password: update.password,
    });
    if (passwordError)
      throw new ApiError(
        "Unable to change your password. Try a stronger password or sign in again."
      );

    return { success: true };
  });
}
