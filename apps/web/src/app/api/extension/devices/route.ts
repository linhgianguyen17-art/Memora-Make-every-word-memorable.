import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { registerDeviceSchema, uuidSchema } from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { data, error } = await auth.supabase
      .from("extension_devices")
      .select("id, device_name, browser_name, extension_version, last_synced_at, created_at")
      .eq("user_id", auth.user.id)
      .order("last_synced_at", { ascending: false });

    if (error) return jsonError(400, "Unable to fetch devices.");
    return NextResponse.json({ devices: data ?? [] });
  } catch (err) {
    return serverError("extension/devices/GET", err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = registerDeviceSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { data, error } = await auth.supabase
      .from("extension_devices")
      .insert({
        user_id: auth.user.id,
        device_name: parsed.data.deviceName,
        browser_name: parsed.data.browserName,
        extension_version: parsed.data.extensionVersion,
      })
      .select("id, device_name, browser_name, extension_version, last_synced_at, created_at")
      .single();

    if (error) return jsonError(400, "Unable to register extension device.");
    return NextResponse.json({ device: data }, { status: 201 });
  } catch (err) {
    return serverError("extension/devices/POST", err);
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const id = new URL(request.url).searchParams.get("id");
    const parsed = uuidSchema.safeParse(id);
    if (!parsed.success) return jsonError(400, "Valid device id is required.");

    const { error } = await auth.supabase
      .from("extension_devices")
      .delete()
      .eq("id", parsed.data)
      .eq("user_id", auth.user.id);

    if (error) return jsonError(400, "Unable to remove device.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError("extension/devices/DELETE", err);
  }
}
