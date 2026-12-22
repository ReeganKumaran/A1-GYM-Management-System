import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, errorResponse, isValidObjectId } from "@/lib/apiAuth";
import dbConnect from "@/lib/mongodb";
import Diet from "@/models/Diet";

// Depends on live data: never run at build time.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    let query = {};
    if (category) {
      query = { category };
    }

    const diets = await Diet.find(query).sort({ createdAt: -1 });

    return NextResponse.json(diets, { status: 200 });
  } catch (error) {
    console.error("Error fetching diets:", error);
    return NextResponse.json(
      { error: "Failed to fetch diets" },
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

    const diet = await Diet.create(body);

    return NextResponse.json(diet, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Failed to create diet");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Diet ID is required" },
        { status: 400 }
      );
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid Diet ID" }, { status: 400 });
    }

    const body = await request.json();

    const diet = await Diet.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!diet) {
      return NextResponse.json(
        { error: "Diet not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(diet, { status: 200 });
  } catch (error) {
    return errorResponse(error, "Failed to update diet");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Diet ID is required" },
        { status: 400 }
      );
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid Diet ID" }, { status: 400 });
    }

    const diet = await Diet.findByIdAndDelete(id);

    if (!diet) {
      return NextResponse.json(
        { error: "Diet not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Diet deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "Failed to delete diet");
  }
}
