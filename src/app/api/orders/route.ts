import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkoutSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet. Add your environment variables in .env.local." },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database connection unavailable." }, { status: 503 });
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to place your order." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted checkout details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // 1. Fetch authoritative restaurant record
    const { data: restaurant, error: restError } = await supabase
      .from("restaurants")
      .select("id, name, delivery_fee, min_order_amount, is_active")
      .eq("id", payload.restaurant_id)
      .single();

    if (restError || !restaurant) {
      return NextResponse.json(
        { error: "Selected restaurant could not be found." },
        { status: 404 }
      );
    }

    if (!restaurant.is_active) {
      return NextResponse.json(
        { error: `${restaurant.name} is currently not accepting orders.` },
        { status: 400 }
      );
    }

    // 2. Deduplicate item quantities and verify against real PostgreSQL prices & availability
    const qtyById = new Map<string, number>();
    for (const item of payload.items) {
      qtyById.set(item.food_item_id, Math.min(50, (qtyById.get(item.food_item_id) ?? 0) + item.quantity));
    }
    const itemIds = Array.from(qtyById.keys());

    const { data: dbItems, error: itemsError } = await supabase
      .from("food_items")
      .select("id, restaurant_id, name, price, is_available")
      .in("id", itemIds);

    if (itemsError || !dbItems || dbItems.length !== itemIds.length) {
      return NextResponse.json(
        { error: "One or more menu items in your cart are no longer available." },
        { status: 400 }
      );
    }

    const orderItemsToPrepare: {
      food_item_id: string;
      item_name_snapshot: string;
      unit_price_snapshot: number;
      quantity: number;
      line_total: number;
    }[] = [];

    let subtotal = 0;

    for (const dbItem of dbItems) {
      if (dbItem.restaurant_id !== restaurant.id) {
        return NextResponse.json(
          { error: `All items must belong to ${restaurant.name}.` },
          { status: 400 }
        );
      }
      if (!dbItem.is_available) {
        return NextResponse.json(
          { error: `"${dbItem.name}" is currently sold out. Please remove it from your cart.` },
          { status: 409 }
        );
      }

      const quantity = qtyById.get(dbItem.id) ?? 0;
      const unitPrice = Number(dbItem.price);
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      subtotal += lineTotal;

      orderItemsToPrepare.push({
        food_item_id: dbItem.id,
        item_name_snapshot: dbItem.name,
        unit_price_snapshot: unitPrice,
        quantity,
        line_total: lineTotal,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const minOrder = Number(restaurant.min_order_amount ?? 0);
    if (subtotal < minOrder) {
      return NextResponse.json(
        {
          error: `Minimum order for ${restaurant.name} is $${minOrder.toFixed(2)}. Please add a few more items.`,
        },
        { status: 400 }
      );
    }

    const deliveryFee = Number(restaurant.delivery_fee ?? 0);
    const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

    const formattedAddress = [
      payload.street_address,
      payload.area ? payload.area : null,
      payload.city,
    ]
      .filter(Boolean)
      .join(", ");

    // 3. Optionally save delivery address
    let savedAddressId: string | null = null;
    if (payload.save_address) {
      const { data: addr } = await supabase
        .from("delivery_addresses")
        .insert({
          user_id: user.id,
          label: payload.address_label || "Home",
          recipient_name: payload.customer_name,
          phone: payload.customer_phone,
          street_address: payload.street_address,
          area: payload.area || null,
          city: payload.city,
          instructions: payload.delivery_notes || null,
        })
        .select("id")
        .single();
      savedAddressId = addr?.id ?? null;
    }

    // 4. Insert Order header (trigger auto-assigns unique CN-YYYY-XXXX order_number)
    const { data: createdOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: "",
        user_id: user.id,
        restaurant_id: restaurant.id,
        restaurant_name_snapshot: restaurant.name,
        delivery_address_id: savedAddressId,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        delivery_address_snapshot: formattedAddress,
        delivery_notes: payload.delivery_notes || null,
        payment_method: "COD",
        status: "Pending",
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
      })
      .select("id, order_number, status, total_amount")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json(
        { error: orderError?.message || "Could not create your order. Please try again." },
        { status: 500 }
      );
    }

    // 5. Insert Order Items with price snapshots
    const itemsPayload = orderItemsToPrepare.map((item) => ({
      ...item,
      order_id: createdOrder.id,
    }));

    const { error: orderItemsError } = await supabase
      .from("order_items")
      .insert(itemsPayload);

    if (orderItemsError) {
      // Clean up orphaned order row on failure (best effort)
      return NextResponse.json(
        { error: "Order items could not be saved. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      order: createdOrder,
    }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while placing your order. Please try again." },
      { status: 500 }
    );
  }
}
