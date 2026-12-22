import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Member from "@/models/Member";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import {
  requireAdmin,
  requireSession,
  errorResponse,
  escapeRegex,
  isValidObjectId,
} from "@/lib/apiAuth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MEMBER_STATUSES = ["active", "inactive", "expired"];

// Depends on live data: never run at build time.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireSession(["admin", "member"]);
    if (auth.response) return auth.response;

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();

    let query: Record<string, unknown> = {};

    if (auth.session.user.role === "member") {
      // Members can only read their own profile.
      query = { userId: auth.session.user.id };
    } else if (search) {
      const pattern = escapeRegex(search);
      query = {
        $or: [
          { name: { $regex: pattern, $options: "i" } },
          { email: { $regex: pattern, $options: "i" } },
          { phone: { $regex: pattern, $options: "i" } },
        ],
      };
    }

    const members = await Member.find(query)
      .populate("packageId")
      .sort({ createdAt: -1 });

    return NextResponse.json(members, { status: 200 });
  } catch (error) {
    console.error("Error fetching members:", error);
    return NextResponse.json(
      { error: "Failed to fetch members" },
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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const { packageId, emergencyContact, status } = body;

    if (!name || !email || !phone || !address) {
      return NextResponse.json(
        { error: "Name, email, phone and address are required" },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }
    if (packageId && !isValidObjectId(packageId)) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 });
    }
    if (status && !MEMBER_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid member status" }, { status: 400 });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 400 }
      );
    }

    // Hash the default password
    const hashedPassword = await bcrypt.hash("member123", 10);

    // Create the User document with role "member"
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "member",
      phone,
    });

    // Create the Member document; roll back the user if this fails so the
    // email is not left "taken" by an orphaned account.
    try {
      const member = await Member.create({
        userId: user._id,
        name,
        email,
        phone,
        address,
        packageId: packageId || undefined,
        emergencyContact: emergencyContact || undefined,
        status: status || undefined,
      });

      return NextResponse.json(member, { status: 201 });
    } catch (memberError) {
      await User.findByIdAndDelete(user._id);
      throw memberError;
    }
  } catch (error) {
    return errorResponse(error, "Failed to create member");
  }
}
