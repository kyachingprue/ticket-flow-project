import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";

export const runtime = "nodejs";

const imgbbResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({ url: z.string().url() }).optional()
});
const imgbbErrorSchema = z.object({
  error: z.object({
    message: z.string().optional(),
    code: z.union([z.string(), z.number()]).optional()
  }).optional()
});

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageBytes = 5 * 1024 * 1024;

function hasExpectedImageSignature(image: Buffer, contentType: string) {
  if (contentType === "image/jpeg") {
    return image.length >= 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  }
  if (contentType === "image/png") {
    return image.length >= 8 &&
      image[0] === 0x89 && image[1] === 0x50 && image[2] === 0x4e && image[3] === 0x47 &&
      image[4] === 0x0d && image[5] === 0x0a && image[6] === 0x1a && image[7] === 0x0a;
  }
  if (contentType === "image/webp") {
    return image.length >= 12 &&
      image.toString("ascii", 0, 4) === "RIFF" &&
      image.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

async function saveDevelopmentProfileImage(userId: string, image: File, bytes: Buffer) {
  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };
  const filename = `${randomUUID()}.${extensionByType[image.type]}`;
  const directory = path.join(process.cwd(), "public", "uploads", "profile");
  const filePath = path.join(directory, filename);
  const imageUrl = `/uploads/profile/${filename}`;

  await mkdir(directory, { recursive: true });
  await writeFile(filePath, bytes, { flag: "wx" });
  try {
    const user = await db.user.update({
      where: { id: userId },
      data: { image: imageUrl },
      select: { image: true }
    });
    console.info("Saved profile image to local development storage.");
    return NextResponse.json(user);
  } catch (error) {
    try {
      await unlink(filePath);
    } catch (cleanupError) {
      console.error("Could not remove an unlinked development profile image.", cleanupError);
    }
    throw error;
  }
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Sign in to change your profile image." }, { status: 401 });

  const apiKey = process.env.IMGBB_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Profile image uploads are not configured. Add IMGBB_API_KEY to the server environment." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Could not parse profile image upload form.", error);
    return NextResponse.json({ error: "Invalid image upload request." }, { status: 400 });
  }
  const image = formData.get("image");
  if (!(image instanceof File)) {
    return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
  }
  if (!allowedTypes.has(image.type)) {
    return NextResponse.json({ error: "Choose a JPG, PNG, or WebP image." }, { status: 400 });
  }
  if (image.size === 0 || image.size > maxImageBytes) {
    return NextResponse.json({ error: "Profile images must be between 1 byte and 5 MB." }, { status: 400 });
  }

  const imageBytes = Buffer.from(await image.arrayBuffer());
  if (!hasExpectedImageSignature(imageBytes, image.type)) {
    return NextResponse.json({ error: "The selected file does not match its image format." }, { status: 400 });
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      return await saveDevelopmentProfileImage(userId, image, imageBytes);
    } catch (error) {
      console.error("Could not save a profile image to local development storage.", error);
      return NextResponse.json({ error: "Could not save the profile image locally. Please try again." }, { status: 500 });
    }
  }

  const upload = new FormData();
  upload.set("image", image, image.name);

  let response: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        body: upload,
        cache: "no-store"
      });
    } catch (error) {
      if (attempt === 1) {
        console.error("ImgBB profile image upload request failed after retry.", error);
        return NextResponse.json({ error: "Could not reach the image upload service. Please try again." }, { status: 502 });
      }
    }

    if (response && (response.ok || response.status < 500 || attempt === 1)) break;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  if (!response) return NextResponse.json({ error: "Could not reach the image upload service. Please try again." }, { status: 502 });

  let responseText: string;
  try {
    responseText = await response.text();
  } catch (error) {
    console.error("Could not read the ImgBB profile image response.", { status: response.status, error });
    return NextResponse.json({ error: "The image upload service returned an invalid response." }, { status: 502 });
  }

  let responseBody: unknown;
  try {
    responseBody = JSON.parse(responseText);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.error("ImgBB returned a non-JSON profile image response.", {
      status: response.status,
      contentType: response.headers.get("content-type")
    });
    if (response.status >= 500) {
      return NextResponse.json(
        { error: "ImgBB is temporarily unavailable. Please try again later." },
        { status: 503, headers: { "Retry-After": "30" } }
      );
    }
    return NextResponse.json({ error: "The image upload service returned an invalid response." }, { status: 502 });
  }

  const providerError = imgbbErrorSchema.safeParse(responseBody);
  if (!response.ok) {
    const providerMessage = providerError.success ? providerError.data.error?.message : undefined;
    const providerCode = providerError.success ? providerError.data.error?.code : undefined;
    console.error("ImgBB rejected a profile image upload.", { status: response.status, providerCode });
    if (response.status >= 500) {
      return NextResponse.json(
        { error: "ImgBB is temporarily unavailable. Please try again later." },
        { status: 503, headers: { "Retry-After": "30" } }
      );
    }
    if (providerMessage?.toLowerCase().includes("api key")) {
      return NextResponse.json(
        { error: "ImgBB rejected the API key. Check IMGBB_API_KEY in your server environment and restart the dev server." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "ImgBB rejected the upload. Check the API key and image, then try again." },
      { status: 502 }
    );
  }

  const parsed = imgbbResponseSchema.safeParse(responseBody);
  const imageUrl = parsed.success ? parsed.data.data?.url : undefined;
  if (!response.ok || !parsed.success || !parsed.data.success || !imageUrl) {
    console.error("ImgBB returned an unsuccessful profile image response.", {
      status: response.status,
      providerCode: providerError.success ? providerError.data.error?.code : undefined
    });
    if (parsed.success && !parsed.data.success && providerError.success &&
      providerError.data.error?.message?.toLowerCase().includes("api key")) {
      return NextResponse.json(
        { error: "ImgBB rejected the API key. Check IMGBB_API_KEY in your server environment and restart the dev server." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "The image upload failed. Try another image or try again later." }, { status: 502 });
  }

  const parsedUrl = new URL(imageUrl);
  if (parsedUrl.protocol !== "https:" || !parsedUrl.hostname.endsWith(".ibb.co")) {
    console.error("ImgBB returned an unexpected profile image URL.");
    return NextResponse.json({ error: "The image upload service returned an unsupported image URL." }, { status: 502 });
  }

  const user = await db.user.update({
    where: { id: userId },
    data: { image: imageUrl },
    select: { image: true }
  });

  return NextResponse.json(user);
}
