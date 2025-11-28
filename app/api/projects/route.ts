import { db } from "@/config/db";
import { chatsTable, framesTable, projectsTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { projectId, frameId, messages } = await req.json();

    const projectResult = await db.insert(projectsTable).values({
      projectId: projectId,
    });

    const frameResult = await db.insert(framesTable).values({
      frameId: frameId,
      projectId: projectId,
    });

    const chatResult = await db.insert(chatsTable).values({
      chatMessage: messages,
      frameId: frameId,
    });

    return NextResponse.json({
      projectId,
      frameId,
      messages,
    });
  } catch (error) {
    console.log(error);
  }
}
