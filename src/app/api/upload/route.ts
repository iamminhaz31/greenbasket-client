import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Vercel accepts request bodies up to about 4.5 MB
const MAX_SIZE = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { message: "Please log in to upload images" },
      { status: 401 }
    );
  }

  const role = String(session.user.role ?? "customer");
  if (!["manager", "admin"].includes(role)) {
    return NextResponse.json(
      { message: "You do not have permission to upload images" },
      { status: 403 }
    );
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { message: "Image upload is not configured on the server" },
      { status: 500 }
    );
  }

  let file: FormDataEntryValue | null = null;
  try {
    const formData = await request.formData();
    file = formData.get("image");
  } catch {
    return NextResponse.json({ message: "Invalid upload request" }, { status: 400 });
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "No image received" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { message: "Only JPG, PNG, WEBP or GIF images are allowed" },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { message: "Image must be smaller than 4 MB" },
      { status: 400 }
    );
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const body = new FormData();
  body.append("image", base64);

  try {
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body }
    );
    const result = await response.json().catch(() => null);
    const url = result?.data?.url;

    if (!response.ok || !result?.success || !url) {
      return NextResponse.json(
        { message: "Image upload failed. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url });
  } catch {
    return NextResponse.json(
      { message: "Could not reach the image service. Please try again." },
      { status: 502 }
    );
  }
}