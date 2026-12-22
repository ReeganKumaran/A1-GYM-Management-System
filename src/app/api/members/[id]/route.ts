import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Member from "@/models/Member";
import User from "@/models/User";
import { requireAdmin, errorResponse, isValidObjectId } from "@/lib/apiAuth";

const UPDATABLE_FIELDS = [
  "name",
  "phone",
  "address",
  "emergencyContact",
  "packageId",
  "status",
] as const;

function invalidId() {
  return NextResponse.json({ error: "Invalid member ID" }, { status: 400 });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;
    if (!isValidObjectId(params.id)) return invalidId();

    await dbConnect();

    const member = await Member.findById(params.id).populate("packageId");

    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(member, { status: 200 });
  } catch (error) {
    console.error("Error fetching member:", error);
    return NextResponse.json(
      { error: "Failed to fetch member" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;
    if (!isValidObjectId(params.id)) return invalidId();

    await dbConnect();

    const body = await request.json();

    // Only allow known profile fields to be updated (email/userId are tied to
    // the login account and must not be changed from here).
    const update: Record<string, unknown> = {};
    for (const field of UPDATABLE_FIELDS) {
      if (field in body) update[field] = body[field];
    }
    // An empty package means "no package": it has to be unset explicitly because
    // Mongoose ignores undefined values in updates.
    const clearPackage = "packageId" in update && !update.packageId;
    if (clearPackage) {
      delete update.packageId;
    } else if (update.packageId && !isValidObjectId(update.packageId as string)) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 });
    }

    const changes = clearPackage ? { ...update, $unset: { packageId: 1 } } : update;

    const member = await Member.findByIdAndUpdate(params.id, changes, {
      new: true,
      runValidators: true,
    }).populate("packageId");

    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    // Keep the login account's display name / phone in sync.
    if (update.name || update.phone) {
      await User.findByIdAndUpdate(member.userId, {
        ...(update.name ? { name: update.name } : {}),
        ...(update.phone ? { phone: update.phone } : {}),
      });
    }

    return NextResponse.json(member, { status: 200 });
  } catch (error) {
    return errorResponse(error, "Failed to update member");
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;
    if (!isValidObjectId(params.id)) return invalidId();

    await dbConnect();

    const member = await Member.findById(params.id);

    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }

    // Delete the associated User document (bills are kept for reporting)
    await User.findByIdAndDelete(member.userId);

    // Delete the Member document
    await Member.findByIdAndDelete(params.id);

    return NextResponse.json(
      { message: "Member deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting member:", error);
    return NextResponse.json(
      { error: "Failed to delete member" },
      { status: 500 }
    );
  }
}
