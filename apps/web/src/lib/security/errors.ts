import { NextResponse } from "next/server";
import type { ZodError } from "zod";

/**
 * Safe API error responses — never expose raw stack traces, SQL errors,
 * or sensitive environment details to clients.
 */
export function jsonError(
  status: number,
  message: string,
  details?: Record<string, string[]>
) {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    { status }
  );
}

export function validationError(error: ZodError) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".") || "_root";
    if (!fieldErrors[path]) fieldErrors[path] = [];
    fieldErrors[path]?.push(issue.message);
  }
  return jsonError(400, "Validation failed.", fieldErrors);
}

export function unauthorizedError() {
  return jsonError(401, "Authentication required.");
}

export function rateLimitError(resetAt: number) {
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  return NextResponse.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    }
  );
}

export function serverError(context: string, err: unknown) {
  // Log server-side only for diagnostics without leaking internals to the response.
  console.error(`[Memora API Error] ${context}:`, err);
  return jsonError(500, "An unexpected error occurred. Please try again.");
}
