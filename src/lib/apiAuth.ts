import { getServerSession, Session } from "next-auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";

type Role = "admin" | "member" | "user";

type AuthResult =
  | { session: Session; response?: undefined }
  | { session?: undefined; response: NextResponse };

/**
 * Ensures the request comes from a signed-in user, optionally with one of the
 * given roles. Returns either the session or a ready-to-return error response.
 */
export async function requireSession(roles?: Role[]): Promise<AuthResult> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return {
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  if (roles && !roles.includes(session.user.role)) {
    return {
      response: NextResponse.json(
        { error: "You do not have permission to perform this action" },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function requireAdmin() {
  return requireSession(["admin"]);
}

/** Escape user input before using it inside a MongoDB $regex. */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isValidObjectId(id: string | null | undefined): id is string {
  return !!id && mongoose.Types.ObjectId.isValid(id);
}

/**
 * Maps Mongoose validation / cast errors to a 400 response so the client gets
 * a useful message instead of a generic 500.
 */
export function errorResponse(error: unknown, fallback: string) {
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors)
      .map((e) => e.message)
      .join(", ");
    return NextResponse.json({ error: message || fallback }, { status: 400 });
  }
  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json({ error: `Invalid value for ${error.path}` }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}
