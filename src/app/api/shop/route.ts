import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { shopItems, users } from "@/db/schema";
import { eq } from "drizzle-orm";

const defaultShopItems = [
  { name: "Jaqueta de Couro Preta", description: "Jaqueta clássica de couro legítimo", category: "clothing", price: 2500, rarity: "rare", imageUrl: "🧥" },
  { name: "Calça Cargo Tática", description: "Calça resistente para operações", category: "clothing", price: 1200, rarity: "common", imageUrl: "👖" },
  { name: "Tênis Esportivo Premium", description: "Calçado de alta performance", category: "clothing", price: 1800, rarity: "rare", imageUrl: "👟" },
  { name: "Óculos Aviador Dourado", description: "Óculos clássicos com armação dourada", category: "accessory", price: 3000, rarity: "epic", imageUrl: "🕶️" },
  { name: "Relógio Luxury Edition", description: "Relógio de luxo em ouro", category: "accessory", price: 5000, rarity: "legendary", imageUrl: "⌚" },
  { name: "Boné Streetwear", description: "Boné estiloso para o dia a dia", category: "accessory", price: 800, rarity: "common", imageUrl: "🧢" },
  { name: "Corte Moicano", description: "Estilo moicano moderno", category: "hair", price: 1500, rarity: "rare", imageUrl: "💇" },
  { name: "Cabelo Longo Liso", description: "Cabelo longo e liso estilizado", category: "hair", price: 1000, rarity: "common", imageUrl: "💇" },
  { name: "Camiseta DRAGON Edition", description: "Camiseta exclusiva Dragon Studios", category: "clothing", price: 4000, rarity: "legendary", imageUrl: "👕" },
  { name: "Corrente de Prata", description: "Corrente fina de prata polida", category: "accessory", price: 2000, rarity: "rare", imageUrl: "📿" },
  { name: "Luvas Táticas", description: "Luvas sem dedos para operações", category: "accessory", price: 1500, rarity: "rare", imageUrl: "🧤" },
  { name: "Jaqueta Bomber", description: "Jaqueta bomber estilo militar", category: "clothing", price: 3500, rarity: "epic", imageUrl: "🧥" },
  { name: "Pintura Midnight Black", description: "Pintura exclusiva para veículos", category: "vehicle_skin", price: 8000, rarity: "epic", imageUrl: "🎨" },
  { name: "Pintura Chrome Silver", description: "Pintura cromada premium", category: "vehicle_skin", price: 15000, rarity: "legendary", imageUrl: "🎨" },
  { name: "Barba Lenhador", description: "Barba cheia e estilizada", category: "hair", price: 1200, rarity: "common", imageUrl: "🧔" },
  { name: "Máscara Tática", description: "Máscara de proteção estilizada", category: "accessory", price: 6000, rarity: "epic", imageUrl: "😷" },
];

export async function GET() {
  try {
    let items = await db.select().from(shopItems);

    if (items.length === 0) {
      // Seed default items
      for (const item of defaultShopItems) {
        await db.insert(shopItems).values(item);
      }
      items = await db.select().from(shopItems);
    }

    return NextResponse.json(items);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, itemId } = await req.json();
    if (!userId || !itemId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const [item] = await db.select().from(shopItems).where(eq(shopItems.id, itemId)).limit(1);
    if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });

    if (user.money < item.price) return NextResponse.json({ error: "Not enough money" }, { status: 400 });

    const ownedItems = (user.ownedItems as string[]) || [];
    if (ownedItems.includes(itemId)) return NextResponse.json({ error: "Already owned" }, { status: 400 });

    const newOwned = [...ownedItems, itemId];
    const newMoney = user.money - item.price;

    await db.update(users).set({
      money: newMoney,
      ownedItems: newOwned,
      updatedAt: new Date(),
    }).where(eq(users.id, userId));

    return NextResponse.json({ success: true, money: newMoney });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
