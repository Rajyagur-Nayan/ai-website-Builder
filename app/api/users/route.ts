import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const user = await currentUser();

  try {
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userResult = await db
      .select()
      .from(usersTable)
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //@ts-ignore
      .where(eq(usersTable.email, user?.primaryEmailAddress?.emailAddress));

    if (!userResult || userResult.length === 0) {
      const data = {
        clerkId: user.id,
        name: user?.fullName ?? "Unknown",
        email:
          user?.primaryEmailAddress?.emailAddress ?? "no-email@example.com",
        credits: 2,
      };

      await db.insert(usersTable).values(data);
      return NextResponse.json({ user: data });
    }

    return NextResponse.json({ user: userResult[0] });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
