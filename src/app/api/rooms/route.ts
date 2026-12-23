import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { gameRooms, roomMembers, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(req: NextRequest) {
  try {
    const { hostId, name, maxPlayers } = await req.json();
    if (!hostId || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const code = generateRoomCode();
    const roomId = uuidv4();

    const [room] = await db.insert(gameRooms).values({
      id: roomId,
      code,
      hostId,
      name,
      maxPlayers: maxPlayers || 8,
    }).returning();

    // Add host as member
    await db.insert(roomMembers).values({
      roomId: room.id,
      userId: hostId,
      isReady: true,
    });

    return NextResponse.json(room);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code");
    const roomId = req.nextUrl.searchParams.get("id");

    if (code) {
      const [room] = await db.select().from(gameRooms).where(eq(gameRooms.code, code)).limit(1);
      if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

      const members = await db.select().from(roomMembers).where(eq(roomMembers.roomId, room.id));
      const memberDetails = [];
      for (const m of members) {
        const [user] = await db.select().from(users).where(eq(users.id, m.userId)).limit(1);
        if (user) memberDetails.push({ ...m, user });
      }

      return NextResponse.json({ ...room, members: memberDetails });
    }

    if (roomId) {
      const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, roomId)).limit(1);
      if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

      const members = await db.select().from(roomMembers).where(eq(roomMembers.roomId, room.id));
      const memberDetails = [];
      for (const m of members) {
        const [user] = await db.select().from(users).where(eq(users.id, m.userId)).limit(1);
        if (user) memberDetails.push({ ...m, user });
      }

      return NextResponse.json({ ...room, members: memberDetails });
    }

    return NextResponse.json({ error: "Missing code or id" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { action, roomId, userId } = await req.json();

    if (action === "join") {
      const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, roomId)).limit(1);
      if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
      if (room.currentPlayers >= room.maxPlayers) return NextResponse.json({ error: "Room full" }, { status: 400 });

      // Check if already in room
      const existing = await db.select().from(roomMembers).where(
        and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId))
      ).limit(1);

      if (existing.length === 0) {
        await db.insert(roomMembers).values({ roomId, userId });
        await db.update(gameRooms).set({ currentPlayers: room.currentPlayers + 1 }).where(eq(gameRooms.id, roomId));
      }

      return NextResponse.json({ success: true });
    }

    if (action === "leave") {
      await db.delete(roomMembers).where(
        and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId))
      );
      const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, roomId)).limit(1);
      if (room && room.currentPlayers > 0) {
        await db.update(gameRooms).set({ currentPlayers: room.currentPlayers - 1 }).where(eq(gameRooms.id, roomId));
      }
      return NextResponse.json({ success: true });
    }

    if (action === "start") {
      await db.update(gameRooms).set({ status: "playing" }).where(eq(gameRooms.id, roomId));
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
