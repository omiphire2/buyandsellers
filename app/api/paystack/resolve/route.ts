import { NextRequest, NextResponse } from "next/server";

function normalizeTokens(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function namesMatch(personalName: string, resolvedAccountName: string): boolean {
  const pTokens = normalizeTokens(personalName);
  const aTokens = normalizeTokens(resolvedAccountName);
  if (pTokens.length < 2 || aTokens.length < 2) return false;
  const pSet = new Set(pTokens);
  const aSet = new Set(aTokens);
  const pInA = pTokens.filter((t) => aSet.has(t)).length;
  const aInP = aTokens.filter((t) => pSet.has(t)).length;
  return pInA >= Math.min(2, pTokens.length) && aInP >= Math.min(2, aTokens.length);
}

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "PAYSTACK_SECRET_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const accountNumber = String(body.account_number || "").replace(/\D/g, "");
    const bankCode = String(body.bank_code || "").trim();
    const personalName = String(body.personal_name || "").trim();

    if (accountNumber.length < 10 || !bankCode) {
      return NextResponse.json(
        { error: "Provide a valid 10-digit account number and bank code." },
        { status: 400 }
      );
    }

    const res = await fetch(
      `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(
        accountNumber
      )}&bank_code=${encodeURIComponent(bankCode)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
      }
    );

    const data = await res.json();
    if (!res.ok || !data?.status || !data?.data?.account_name) {
      return NextResponse.json(
        { error: data?.message || "Could not resolve bank account name with Paystack." },
        { status: 400 }
      );
    }

    const resolvedName = String(data.data.account_name).trim();
    const matched = personalName ? namesMatch(personalName, resolvedName) : true;

    return NextResponse.json({
      account_number: accountNumber,
      account_name: resolvedName,
      matched,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error)?.message || "Failed to verify bank account." },
      { status: 500 }
    );
  }
}
