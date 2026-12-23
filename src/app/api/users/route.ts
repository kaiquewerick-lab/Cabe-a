import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, email, username, displayName, avatarUrl } = body;

    if (!id || !email || !username || !displayName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (existing.length > 0) {
      // Update last online
      await db.update(users).set({ isOnline: true, lastOnline: new Date() }).where(eq(users.id, id));
      return NextResponse.json(existing[0]);
    }

    const [newUser] = await db.insert(users).values({
      id,
      email,
      username,
      displayName,
      avatarUrl: avatarUrl || null,
    }).returning();

    return NextResponse.json(newUser);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("id");
    const search = req.nextUrl.searchParams.get("search");

    if (userId) {
      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      return NextResponse.json(user);
    }

    if (search) {
      const { ilike } = await import("drizzle-orm");
      const results = await db.select().from(users).where(ilike(users.username, `%${search}%`)).limit(20);
      return NextResponse.json(results);
    }

    return NextResponse.json({ error: "Missing id or search param" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });

    const [updated] = await db.update(users).set({ ...updates, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
