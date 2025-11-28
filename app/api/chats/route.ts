// app/api/chats/route.ts
import { db } from "@/config/db";
import { chatsTable } from "@/config/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest) {
  try {
    // 1. Get data from the request
    const { message, frameId } = await req.json();

    // 2. THE FIX: Check if 'message' has a value
    if (!message) {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 401 } // 400 Bad Request
      );
    }

    if (!frameId) {
      return NextResponse.json(
        { error: "frameId is required" },
        { status: 401 }
      );
    }

    // 3. Now this code is safe to run
    const result = await db
      .update(chatsTable)
      .set({
        chatMessage: message,
      })
      .where(eq(chatsTable.frameId, frameId));

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
