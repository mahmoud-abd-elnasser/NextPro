"use server";

import z from "zod";
import { PostSchema } from "./schemas/blog";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/auth-server";
import type { Id } from "@/convex/_generated/dataModel";

export async function createBlogAction(data: z.infer<typeof PostSchema>) {
  try {
    const parsed = PostSchema.safeParse(data);
    if (!parsed.success) throw new Error("Something went wrong");

    const token = await getToken();
    let imageStorageId: Id<"_storage"> | undefined;

    if (parsed.data.image) {
      const imageUrl = await fetchMutation(
        api.posts.generateImageUploadUrl,
        {},
        { token },
      );

      const uploadResult = await fetch(imageUrl, {
        method: "POST",
        headers: {
          "Content-Type": parsed.data.image.type,
        },
        body: parsed.data.image,
      });

      if (!uploadResult.ok) {
        return {
          error: "Failed to upload image.",
        };
      }

      const { storageId } = await uploadResult.json();
      imageStorageId = storageId;
    }

    await fetchMutation(
      api.posts.createPost,
      {
        body: parsed.data.content,
        title: parsed.data.title,
        ...(imageStorageId ? { imageStorageId } : {}),
      },
      {
        token,
      },
    );
  } catch {
    return {
      error: "Failed to create post.",
    };
  }

  return redirect("/blog");
}
