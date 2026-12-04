import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";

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

  const upload = new FormData();
  upload.set("image", image, image.name);

  let response: Response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      body: upload,
      cache: "no-store"
    });
  } catch (error) {
    console.error("ImgBB profile image upload request failed.", error);
    return NextResponse.json({ error: "Could not reach the image upload service. Please try again." }, { status: 502 });
  }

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
