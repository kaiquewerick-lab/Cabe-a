import { pgTable, text, timestamp, integer, boolean, jsonb, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Firebase UID
  email: text("email").notNull(),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  level: integer("level").notNull().default(1),
  experience: integer("experience").notNull().default(0),
  money: integer("money").notNull().default(5000),
  totalPlayTime: integer("total_play_time").notNull().default(0),
  reputation: integer("reputation").notNull().default(0),
  inventory: jsonb("inventory").notNull().default("[]"),
  ownedItems: jsonb("owned_items").notNull().default("[]"),
  equippedItems: jsonb("equipped_items").notNull().default("{}"),
  achievements: jsonb("achievements").notNull().default("[]"),
  settings: jsonb("settings").notNull().default("{}"),
  characterCustomization: jsonb("character_customization").notNull().default("{}"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  lastOnline: timestamp("last_online").notNull().defaultNow(),
  isOnline: boolean("is_online").notNull().default(false),
});

export const friendships = pgTable("friendships", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id),
  friendId: text("friend_id").notNull().references(() => users.id),
  status: text("status").notNull().default("pending"), // pending, accepted, rejected
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const gameRooms = pgTable("game_rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  hostId: text("host_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  maxPlayers: integer("max_players").notNull().default(8),
  currentPlayers: integer("current_players").notNull().default(1),
  status: text("status").notNull().default("waiting"), // waiting, playing, finished
  settings: jsonb("settings").notNull().default("{}"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const roomMembers = pgTable("room_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id").notNull().references(() => gameRooms.id),
  userId: text("user_id").notNull().references(() => users.id),
  isReady: boolean("is_ready").notNull().default(false),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // friend_request, room_invite, achievement
  title: text("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data").notNull().default("{}"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const shopItems = pgTable("shop_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // clothing, hair, accessory, vehicle_skin
  price: integer("price").notNull(),
  imageUrl: text("image_url"),
  rarity: text("rarity").notNull().default("common"), // common, rare, epic, legendary
  metadata: jsonb("metadata").notNull().default("{}"),
});
