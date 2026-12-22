import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  requireSession,
  errorResponse,
  isValidObjectId,
} from "@/lib/apiAuth";
import dbConnect from "@/lib/mongodb";
import Bill from "@/models/Bill";
import Member from "@/models/Member";

const BILL_STATUSES = ["paid", "pending", "overdue"];

// Depends on live data: never run at build time.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireSession(["admin", "member"]);
    if (auth.response) return auth.response;

    await dbConnect();

    const { searchParams } = new URL(request.url);
    let memberId = searchParams.get("memberId");

    // Members may only see their own bills, whatever memberId they pass.
    if (auth.session.user.role === "member") {
      const ownMember = await Member.findOne({
        userId: auth.session.user.id,
      }).select("_id");
      if (!ownMember) return NextResponse.json([], { status: 200 });
      memberId = ownMember._id.toString();
    }

    if (memberId && !isValidObjectId(memberId)) {
      return NextResponse.json({ error: "Invalid member ID" }, { status: 400 });
    }

    let query = {};
    if (memberId) {
      query = { memberId };
    }

    const bills = await Bill.find(query)
      .populate("memberId")
      .sort({ createdAt: -1 });

    return NextResponse.json(bills, { status: 200 });
  } catch (error) {
    console.error("Error fetching bills:", error);
    return NextResponse.json(
      { error: "Failed to fetch bills" },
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

    if (!isValidObjectId(body?.memberId) || !(await Member.exists({ _id: body.memberId }))) {
      return NextResponse.json({ error: "Please select a valid member" }, { status: 400 });
    }

    const bill = await Bill.create(body);

    return NextResponse.json(bill, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Failed to create bill");
  }
}

/** Update a bill's payment status (and optionally how it was paid). */
export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Bill ID is required" }, { status: 400 });
    }
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid Bill ID" }, { status: 400 });
    }

    const body = await request.json();

    if (!BILL_STATUSES.includes(body?.status)) {
      return NextResponse.json({ error: "Invalid bill status" }, { status: 400 });
    }

    const bill = await Bill.findByIdAndUpdate(
      id,
      {
        status: body.status,
        ...(typeof body.paymentMethod === "string" && body.paymentMethod.trim()
          ? { paymentMethod: body.paymentMethod.trim() }
          : {}),
      },
      { new: true, runValidators: true }
    ).populate("memberId");

    if (!bill) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }

    return NextResponse.json(bill, { status: 200 });
  } catch (error) {
    return errorResponse(error, "Failed to update bill");
  }
}
