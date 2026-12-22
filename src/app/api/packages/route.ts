import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, errorResponse } from "@/lib/apiAuth";
import dbConnect from "@/lib/mongodb";
import Package from "@/models/Package";

// Always read from the database: without this Next.js would run the handler once
// at build time and keep serving that cached list.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    const packages = await Package.find().sort({ createdAt: -1 });

    return NextResponse.json(packages, { status: 200 });
  } catch (error) {
    console.error("Error fetching packages:", error);
    return NextResponse.json(
      { error: "Failed to fetch packages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    await dbConnect();

    const body = await request.json();

    const pkg = await Package.create(body);

    return NextResponse.json(pkg, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Failed to create package");
  }
}
