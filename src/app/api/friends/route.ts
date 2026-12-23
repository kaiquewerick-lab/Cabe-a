import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { friendships, users } from "@/db/schema";
import { eq, and, or } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { userId, friendId } = await req.json();
    if (!userId || !friendId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    if (userId === friendId) return NextResponse.json({ error: "Cannot add yourself" }, { status: 400 });

    // Check existing
    const existing = await db.select().from(friendships).where(
      or(
        and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
        and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
      )
    ).limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "Friendship already exists" }, { status: 409 });
    }

    const [friendship] = await db.insert(friendships).values({ userId, friendId, status: "pending" }).returning();
    return NextResponse.json(friendship);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    const status = req.nextUrl.searchParams.get("status") || "accepted";

    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

    const results = await db.select().from(friendships).where(
      and(
        or(eq(friendships.userId, userId), eq(friendships.friendId, userId)),
        eq(friendships.status, status)
      )
    );

    // Get friend details
    const friendIds = results.map(r => r.userId === userId ? r.friendId : r.userId);
    const friendDetails = [];
    for (const fid of friendIds) {
      const [user] = await db.select().from(users).where(eq(users.id, fid)).limit(1);
      if (user) friendDetails.push({ ...user, friendshipId: results.find(r => r.userId === fid || r.friendId === fid)?.id });
    }

    return NextResponse.json(friendDetails);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { friendshipId, status } = await req.json();
    if (!friendshipId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const [updated] = await db.update(friendships).set({ status }).where(eq(friendships.id, friendshipId)).returning();
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const friendshipId = req.nextUrl.searchParams.get("id");
    if (!friendshipId) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await db.delete(friendships).where(eq(friendships.id, friendshipId));
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
