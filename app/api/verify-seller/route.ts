import { NextRequest, NextResponse } from "next/server";

function normalizeName(v: string): string {
  return String(v || "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function namesMatch(nameA: string, nameB: string): boolean {
  const normA = normalizeName(nameA);
  const normB = normalizeName(nameB);
  if (!normA || !normB) return false;
  const tokensA = normA.split(" ").filter((t) => t.length > 1);
  const tokensB = normB.split(" ").filter((t) => t.length > 1);
  if (tokensA.length === 0 || tokensB.length === 0) return false;
  const aInB = tokensA.filter((t) => normB.includes(t)).length;
  const bInA = tokensB.filter((t) => normA.includes(t)).length;
  return aInB >= Math.min(2, tokensA.length) && bInA >= Math.min(2, tokensB.length);
}

async function lookupNinName(nin: string): Promise<{
  attempted: boolean;
  officialName: string;
  error?: string;
}> {
  const premblyKey = process.env.PREMBLY_API_KEY || "";
  const premblyAppId = process.env.PREMBLY_APP_ID || "";
  const dojahAppId = process.env.DOJAH_APP_ID || "";
  const dojahSecret = process.env.DOJAH_SECRET_KEY || "";
  const youverifyKey = process.env.YOUVERIFY_API_KEY || "";

  if (premblyKey) {
    const res = await fetch("https://api.prembly.com/identitypass/verification/vnin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": premblyKey,
        ...(premblyAppId ? { "app-id": premblyAppId } : {}),
      },
      body: JSON.stringify({ number: nin }),
      cache: "no-store",
    });
    const json = await res.json();
    const d = json?.data || json?.nin_data || {};
    const officialName = [
      d.firstname || d.first_name,
      d.middlename || d.middle_name,
      d.lastname || d.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (res.ok && json?.status && officialName) {
      return { attempted: true, officialName };
    }
    return {
      attempted: true,
      officialName: "",
      error: json?.detail || json?.message || "NIN record not found or invalid.",
    };
  }

  if (dojahAppId && dojahSecret) {
    const res = await fetch(
      `https://api.dojah.io/api/v1/kyc/nin?nin=${encodeURIComponent(nin)}`,
      {
        headers: {
          AppId: dojahAppId,
          Authorization: dojahSecret,
        },
        cache: "no-store",
      }
    );
    const json = await res.json();
    const entity = json?.entity || {};
    const officialName = [entity.first_name, entity.middle_name, entity.last_name]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (res.ok && officialName) {
      return { attempted: true, officialName };
    }
    return {
      attempted: true,
      officialName: "",
      error: json?.error || json?.message || "NIN record not found or invalid.",
    };
  }

  if (youverifyKey) {
    const res = await fetch("https://api.youverify.co/v2/api/identity/ng/nin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        token: youverifyKey,
      },
      body: JSON.stringify({ id: nin, isSubjectConsent: true }),
      cache: "no-store",
    });
    const json = await res.json();
    const data = json?.data || {};
    const officialName = [data.firstName, data.middleName, data.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (res.ok && json?.success && officialName) {
      return { attempted: true, officialName };
    }
    return {
      attempted: true,
      officialName: "",
      error: json?.message || "NIN record not found or invalid.",
    };
  }

  return { attempted: false, officialName: "" };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const nin = String(body.nin || body.idNumber || "").replace(/\D/g, "");
    const bankCode = String(body.bankCode || "").trim();
    const accountNumber = String(body.accountNumber || "").replace(/\D/g, "");

    const paystackSecret = process.env.PAYSTACK_SECRET_KEY || "";

    if (!fullName || normalizeName(fullName).split(" ").filter(Boolean).length < 2) {
      return NextResponse.json(
        { error: "Enter your full name (at least first and last name) to verify against your NIN and bank." },
        { status: 400 }
      );
    }

    if (accountNumber.length !== 10 || !bankCode) {
      return NextResponse.json(
        { error: "Select your bank and enter a valid 10-digit account number." },
        { status: 400 }
      );
    }

    if (!/^\d{11}$/.test(nin) || /^(\d)\1{10}$/.test(nin)) {
      return NextResponse.json(
        { error: "Enter a valid 11-digit NIN in Step 1." },
        { status: 400 }
      );
    }

    if (!paystackSecret) {
      return NextResponse.json(
        { error: "PAYSTACK_SECRET_KEY is missing in .env.local." },
        { status: 500 }
      );
    }

    const psRes = await fetch(
      `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(
        accountNumber
      )}&bank_code=${encodeURIComponent(bankCode)}`,
      {
        headers: { Authorization: `Bearer ${paystackSecret}` },
        cache: "no-store",
      }
    );
    const psJson = await psRes.json();

    if (!psRes.ok || !psJson?.status || !psJson?.data?.account_name) {
      return NextResponse.json({
        fullyVerified: false,
        nin: {
          checked: false,
          verified: false,
          officialName: "",
          matchesBankName: false,
          message: "Could not verify bank account first.",
        },
        bank: {
          checked: true,
          verified: false,
          accountName: "",
          nameMatches: false,
          message: psJson?.message || "Could not resolve bank account number with Paystack.",
        },
      });
    }

    const resolvedBankName = String(psJson.data.account_name);
    const bankMatchesEntered = namesMatch(fullName, resolvedBankName);

    const ninLookup = await lookupNinName(nin);
    let ninVerified = false;
    let ninMatchesBank = false;
    let ninMessage =
      "Live NIN name lookup is not configured (add Prembly, Dojah, or Youverify API key to verify the name on the NIN against the bank name).";

    if (ninLookup.attempted) {
      if (!ninLookup.officialName) {
        ninMessage = `NIN (${nin}) could not be verified: ${ninLookup.error || "No name returned."}`;
      } else {
        ninMatchesBank = namesMatch(ninLookup.officialName, resolvedBankName);
        const matchesEntered = namesMatch(ninLookup.officialName, fullName);
        ninVerified = ninMatchesBank && matchesEntered;
        ninMessage = ninVerified
          ? `NIN name (${ninLookup.officialName}) matches bank account name (${resolvedBankName}).`
          : `NIN name mismatch: NIN has "${ninLookup.officialName}", which does not match bank account name "${resolvedBankName}".`;
      }
    }

    const fullyVerified = bankMatchesEntered && ninVerified;

    return NextResponse.json({
      fullyVerified,
      nin: {
        checked: ninLookup.attempted,
        verified: ninVerified,
        officialName: ninLookup.officialName,
        matchesBankName: ninMatchesBank,
        message: ninMessage,
      },
      bank: {
        checked: true,
        verified: bankMatchesEntered,
        accountName: resolvedBankName,
        nameMatches: bankMatchesEntered,
        message: bankMatchesEntered
          ? `Bank account name (${resolvedBankName}) matches "${fullName}".`
          : `Name mismatch: Bank returned "${resolvedBankName}", which does not match "${fullName}".`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Verification service error." },
      { status: 500 }
    );
  }
}
