import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  // Get the WEBHOOK_SECRET from environment variables
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error(
      "Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local"
    );
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error occurred -- no svix headers", {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error occurred", {
      status: 400,
    });
  }

  // Get the event type
  const eventType = evt.type;
  console.log(`[Clerk Webhook] Received event: ${eventType}`);

  // --- HANDLE THE EVENT ---

  // 1. When a new user signs up
  if (eventType === "user.created") {
    const { id, email_addresses, first_name, last_name } = evt.data;

    const email = email_addresses[0]?.email_address || null;
    const name = `${first_name || ""} ${last_name || ""}`.trim() || "Unknown";

    // Insert into your Neon database
    await db.insert(usersTable).values({
      clerkId: id,
      email: email,
      name: name,
      credits: 2, // Your default credits
    });

    console.log(`[DB] Created new user: ${id}`);
  }

  // 2. When a user updates their info
  if (eventType === "user.updated") {
    const { id, email_addresses, first_name, last_name } = evt.data;

    await db
      .update(usersTable)
      .set({
        email: email_addresses[0]?.email_address,
        name: `${first_name || ""} ${last_name || ""}`.trim() || "Unknown",
      })
      .where(eq(usersTable.clerkId, id));

    console.log(`[DB] Updated user: ${id}`);
  }

  // 3. When a user is deleted
  if (eventType === "user.deleted") {
    const { id } = evt.data;
    if (id) {
      await db.delete(usersTable).where(eq(usersTable.clerkId, id));
      console.log(`[DB] Deleted user: ${id}`);
    }
  }

  return new Response("Webhook processed", { status: 200 });
}
