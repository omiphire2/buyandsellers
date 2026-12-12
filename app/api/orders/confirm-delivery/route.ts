import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const orderId = String(body.order_id || "").trim();
    const fallbackAmount = Number(body.fallback_amount || 0);
    const fallbackSellerId = String(body.fallback_seller_id || "").trim();

    if (!orderId) {
      return NextResponse.json({ error: "order_id is required." }, { status: 400 });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    const { data: ord, error: ordErr } = await admin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (ordErr) {
      return NextResponse.json({ error: ordErr.message }, { status: 400 });
    }

    const sellerId = String(ord?.seller_id || fallbackSellerId || "").trim();
    if (!sellerId) {
      return NextResponse.json({ error: "Seller ID not found on order." }, { status: 400 });
    }

    if (ord?.balance_credited === true) {
      const { data: existingProf } = await admin
        .from("profiles")
        .select("available_balance")
        .eq("id", sellerId)
        .maybeSingle();

      return NextResponse.json({
        ok: true,
        already_credited: true,
        seller_id: sellerId,
        available_balance: Number(existingProf?.available_balance || 0),
      });
    }

    const gross = Number(
      ord?.total_amount ?? ord?.amount ?? ord?.price ?? fallbackAmount ?? 0
    );

    if (!Number.isFinite(gross) || gross <= 0) {
      return NextResponse.json(
        { error: "Order amount is zero or missing; cannot credit balance." },
        { status: 400 }
      );
    }

    const netPayout = Number((gross * 0.9).toFixed(2));

    const { data: sellerProf, error: profErr } = await admin
      .from("profiles")
      .select("id, available_balance")
      .eq("id", sellerId)
      .single();

    if (profErr || !sellerProf) {
      return NextResponse.json(
        { error: profErr?.message || "Seller profile not found." },
        { status: 404 }
      );
    }

    const prevBal = Number(sellerProf.available_balance || 0);
    const nextBal = Number((prevBal + netPayout).toFixed(2));

    const { error: updProfErr } = await admin
      .from("profiles")
      .update({ available_balance: nextBal })
      .eq("id", sellerId);

    if (updProfErr) {
      return NextResponse.json({ error: updProfErr.message }, { status: 500 });
    }

    if (ord?.id) {
      await admin
        .from("orders")
        .update({ balance_credited: true })
        .eq("id", ord.id);
    }

    return NextResponse.json({
      ok: true,
      seller_id: sellerId,
      gross_amount: gross,
      net_credited: netPayout,
      available_balance: nextBal,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error)?.message || "Failed to credit seller balance." },
      { status: 500 }
    );
  }
}
