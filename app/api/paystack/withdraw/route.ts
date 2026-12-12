import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!secretKey || !supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Server payout environment variables are missing." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const sellerId = String(body.seller_id || "").trim();
    const amount = Number(body.amount || 0);

    if (!sellerId || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid seller ID or withdrawal amount." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
    const { data: prof, error: profErr } = await supabaseAdmin
      .from("profiles")
      .select(
        "id, full_name, bank_account_name, bank_code, account_number, recipient_code, available_balance"
      )
      .eq("id", sellerId)
      .single();

    if (profErr || !prof) {
      return NextResponse.json({ error: "Seller profile not found." }, { status: 404 });
    }

    const currentBalance = Number(prof.available_balance || 0);
    if (amount > currentBalance) {
      return NextResponse.json(
        { error: `Insufficient balance. Available: ₦${currentBalance.toLocaleString()}` },
        { status: 400 }
      );
    }

    const acctNumber = String(prof.account_number || "").replace(/\D/g, "");
    const bankCode = String(prof.bank_code || "").trim();
    const acctName = String(prof.bank_account_name || prof.full_name || "").trim();

    if (acctNumber.length < 10 || !bankCode) {
      return NextResponse.json(
        { error: "Save a verified bank code and 10-digit account number before withdrawing." },
        { status: 400 }
      );
    }

    let recipientCode = String(prof.recipient_code || "").trim();
    if (!recipientCode) {
      const recRes = await fetch("https://api.paystack.co/transferrecipient", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "nuban",
          name: acctName || "Seller",
          account_number: acctNumber,
          bank_code: bankCode,
          currency: "NGN",
        }),
      });
      const recData = await recRes.json();
      if (!recRes.ok || !recData?.status || !recData?.data?.recipient_code) {
        return NextResponse.json(
          { error: recData?.message || "Failed to create Paystack transfer recipient." },
          { status: 400 }
        );
      }
      recipientCode = String(recData.data.recipient_code);
      await supabaseAdmin
        .from("profiles")
        .update({ recipient_code: recipientCode })
        .eq("id", sellerId);
    }

    const reference = `wdr_${sellerId.slice(0, 8)}_${Date.now()}`;
    const amountKobo = Math.round(amount * 100);

    const txRes = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "balance",
        amount: amountKobo,
        recipient: recipientCode,
        reference,
        reason: "BuyandSellers.com seller payout after delivery confirmation",
      }),
    });

    const txData = await txRes.json();
    if (!txRes.ok || !txData?.status) {
      return NextResponse.json(
        { error: txData?.message || "Paystack transfer could not be initiated." },
        { status: 400 }
      );
    }

    const nextBalance = Number((currentBalance - amount).toFixed(2));
    await supabaseAdmin
      .from("profiles")
      .update({ available_balance: nextBalance })
      .eq("id", sellerId);

    await supabaseAdmin.from("seller_withdrawals").insert({
      seller_id: sellerId,
      amount,
      bank_code: bankCode,
      account_number: acctNumber,
      account_name: acctName,
      recipient_code: recipientCode,
      transfer_reference: txData?.data?.reference || reference,
      status: txData?.data?.status || "processing",
    });

    return NextResponse.json({
      ok: true,
      available_balance: nextBalance,
      reference: txData?.data?.reference || reference,
      status: txData?.data?.status || "processing",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error)?.message || "Withdrawal failed." },
      { status: 500 }
    );
  }
}
