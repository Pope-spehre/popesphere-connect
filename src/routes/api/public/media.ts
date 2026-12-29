import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { signedMediaUrl } from "@/lib/social.server";

const UploadInput = z.object({
  folder: z.enum(["posts", "stories", "messages", "avatars"]),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(1).max(900_000),
});

export const Route = createFileRoute("/api/public/media")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "uploadMedia",
        input: UploadInput,
        output: z.object({ path: z.string(), url: z.string() }),
        handler: async ({ input, userId, supabase }) => {
          let decoded: string;
          try {
            decoded = atob(input.base64);
          } catch {
            throw apiError(400, "That photo could not be read");
          }
          if (decoded.length > 650_000) throw apiError(413, "Choose a smaller photo");
          const bytes = Uint8Array.from(decoded, (value) => value.charCodeAt(0));
          const extension = input.contentType === "image/png" ? "png" : input.contentType === "image/webp" ? "webp" : "jpg";
          const path = `${userId}/${input.folder}/${crypto.randomUUID()}.${extension}`;
          const { error } = await supabase.storage.from("media").upload(path, bytes, { contentType: input.contentType, upsert: false });
          if (error) throw error;
          const url = await signedMediaUrl(supabase, path, true);
          if (!url) throw new Error("Media preview unavailable");
          return { path, url };
        },
      }),
    ),
  },
});