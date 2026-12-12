"use client";

import React, { useEffect, useMemo, useState } from "react";
import { supabase, COMMISSION_RATE } from "@/lib/supabase";
import FaceScanModal, { FaceScanResult } from "@/components/FaceScanModal";
import {
  Store,
  MessageSquare,
  Plus,
  Send,
  LogOut,
  FileText,
  CheckCircle2,
  Truck,
  Search,
  ChevronRight,
  ShieldCheck,
  Flame,
  Smartphone,
  Watch,
  Shirt,
  Package,
  Zap,
  Dumbbell,
  X,
  ImagePlus,
  Paperclip,
  Film,
  Star,
  MessageCircle,
  Pencil,
  Trash2,
  AlertTriangle,
  LifeBuoy,
} from "lucide-react";

const NIGERIA_STATES_AND_LGAS: Record<string, string[]> = {
  "Abia": ["Aba North", "Aba South", "Arochukwu", "Bende", "Ikwuano", "Isiala Ngwa North", "Isiala Ngwa South", "Isuikwuato", "Obi Ngwa", "Ohafia", "Osisioma Ngwa", "Ugwunagbo", "Ukwa East", "Ukwa West", "Umuahia North", "Umuahia South", "Umu-Nneochi"],
  "Adamawa": ["Demsa", "Fufore", "Ganye", "Gayuk", "Gombi", "Grie", "Hong", "Jada", "Lamurde", "Madagali", "Maiha", "Mayo-Belwa", "Michika", "Mubi North", "Mubi South", "Numan", "Shelleng", "Song", "Toungo", "Yola North", "Yola South"],
  "Akwa Ibom": ["Abak", "Eastern Obolo", "Eket", "Esit Eket", "Essien Udim", "Etim Ekpo", "Etinan", "Ibeno", "Ibesikpo Asutan", "Ibiono Ibom", "Ika", "Ikono", "Ikot Abasi", "Ikot Ekpene", "Ini", "Itu", "Mbo", "Mkpat-Enin", "Nsit-Atai", "Nsit-Ibom", "Nsit-Ubium", "Obot Akara", "Okobo", "Onna", "Oron", "Oruk Anam", "Udung-Uko", "Ukanafun", "Uruan", "Urue-Offong/Oruko", "Uyo"],
  "Anambra": ["Aguata", "Anambra East", "Anambra West", "Anaocha", "Awka North", "Awka South", "Ayamelum", "Dunukofia", "Ekwusigo", "Idemili North", "Idemili South", "Ihiala", "Njikoka", "Nnewi North", "Nnewi South", "Ogbaru", "Onitsha North", "Onitsha South", "Orumba North", "Orumba South", "Oyi"],
  "Bauchi": ["Alkaleri", "Bauchi", "Bogoro", "Damban", "Darazo", "Dass", "Gamawa", "Ganjuwa", "Giade", "Itas/Gadau", "Jama'are", "Katagum", "Kirfi", "Misau", "Ningi", "Shira", "Tafawa Balewa", "Toro", "Warji", "Zaki"],
  "Bayelsa": ["Brass", "Ekeremor", "Kolokuma/Opokuma", "Nembe", "Ogbia", "Sagbama", "Southern Ijaw", "Yenagoa"],
  "Benue": ["Ado", "Agatu", "Apa", "Buruku", "Gboko", "Guma", "Gwer East", "Gwer West", "Katsina-Ala", "Konshisha", "Kwande", "Logo", "Makurdi", "Obi", "Ogbadibo", "Ohimini", "Oju", "Okpokwu", "Otukpo", "Tarka", "Ukum", "Ushongo", "Vandeikya"],
  "Borno": ["Abadam", "Askira/Uba", "Bama", "Bayo", "Biu", "Chibok", "Damboa", "Dikwa", "Gubio", "Guzamala", "Gwoza", "Hawul", "Jere", "Kaga", "Kala/Balge", "Konduga", "Kukawa", "Kwaya Kusar", "Mafa", "Magumeri", "Maiduguri", "Marte", "Mobbar", "Monguno", "Ngala", "Nganzai", "Shani"],
  "Cross River": ["Abi", "Akamkpa", "Akpabuyo", "Bakassi", "Bekwarra", "Biase", "Boki", "Calabar Municipal", "Calabar South", "Etung", "Ikom", "Obanliku", "Obubra", "Obudu", "Odukpani", "Ogoja", "Yakuur", "Yala"],
  "Delta": ["Aniocha North", "Aniocha South", "Bomadi", "Burutu", "Ethiope East", "Ethiope West", "Ika North East", "Ika South", "Isoko North", "Isoko South", "Ndokwa East", "Ndokwa West", "Okpe", "Oshimili North", "Oshimili South", "Patani", "Sapele", "Udu", "Ughelli North", "Ughelli South", "Ukwuani", "Uvwie", "Warri North", "Warri South", "Warri South West"],
  "Ebonyi": ["Abakaliki", "Afikpo North", "Afikpo South", "Ebonyi", "Ezza North", "Ezza South", "Ikwo", "Ishielu", "Ivo", "Izzi", "Ohaozara", "Ohaukwu", "Onicha"],
  "Edo": ["Akoko-Edo", "Egor", "Esan Central", "Esan North-East", "Esan South-East", "Esan West", "Etsako Central", "Etsako East", "Etsako West", "Igueben", "Ikpoba-Okha", "Oredo", "Orhionmwon", "Ovia North-East", "Ovia South-West", "Owan East", "Owan West", "Uhunmwonde"],
  "Ekiti": ["Ado Ekiti", "Efon", "Ekiti East", "Ekiti South-West", "Ekiti West", "Emure", "Gbonyin", "Ido Osi", "Ijero", "Ikere", "Ikole", "Ilejemeje", "Irepodun/Ifelodun", "Ise/Orun", "Moba", "Oye"],
  "Enugu": ["Aninri", "Awgu", "Enugu East", "Enugu North", "Enugu South", "Ezeagu", "Igbo Etiti", "Igbo Eze North", "Igbo Eze South", "Isi Uzo", "Nkanu East", "Nkanu West", "Nsukka", "Oji River", "Udenu", "Udi", "Uzo-Uwani"],
  "FCT": ["Abaji", "Abuja Municipal", "Bwari", "Gwagwalada", "Kuje", "Kwali"],
  "Gombe": ["Akko", "Balanga", "Billiri", "Dukku", "Funakaye", "Gombe", "Kaltungo", "Kwami", "Nafada", "Shongom", "Yamaltu/Deba"],
  "Imo": ["Aboh Mbaise", "Ahiazu Mbaise", "Ehime Mbano", "Ezinihitte", "Ideato North", "Ideato South", "Ihitte/Uboma", "Ikeduru", "Isiala Mbano", "Isu", "Mbaitoli", "Ngor Okpala", "Njaba", "Nkwerre", "Nwangele", "Obowo", "Oguta", "Ohaji/Egbema", "Okigwe", "Onuimo", "Orlu", "Orsu", "Oru East", "Oru West", "Owerri Municipal", "Owerri North", "Owerri West"],
  "Jigawa": ["Auyo", "Babura", "Biriniwa", "Birnin Kudu", "Buji", "Dutse", "Gagarawa", "Garki", "Gumel", "Guri", "Gwaram", "Gwiwa", "Hadejia", "Jahun", "Kafin Hausa", "Kaugama", "Kazaure", "Kiri Kasama", "Kiyawa", "Maigatari", "Malam Madori", "Miga", "Ringim", "Roni", "Sule Tankarkar", "Taura", "Yankwashi"],
  "Kaduna": ["Birnin Gwari", "Chikun", "Giwa", "Igabi", "Ikara", "Jaba", "Jema'a", "Kachia", "Kaduna North", "Kaduna South", "Kagarko", "Kajuru", "Kaura", "Kauru", "Kubau", "Kudan", "Lere", "Makarfi", "Sabon Gari", "Sanga", "Soba", "Zangon Kataf", "Zaria"],
  "Kano": ["Ajingi", "Albasu", "Bagwai", "Bebeji", "Bichi", "Bunkure", "Dala", "Dambatta", "Dawakin Kudu", "Dawakin Tofa", "Doguwa", "Fagge", "Gabasawa", "Garko", "Garun Mallam", "Gaya", "Gezawa", "Gwale", "Gwarzo", "Kabo", "Kano Municipal", "Karaye", "Kibiya", "Kiru", "Kumbotso", "Kunchi", "Kura", "Madobi", "Makoda", "Minjibir", "Nasarawa", "Rano", "Rimin Gado", "Rogo", "Shanono", "Sumaila", "Takai", "Tarauni", "Tofa", "Tsanyawa", "Tudun Wada", "Ungogo", "Warawa", "Wudil"],
  "Katsina": ["Bakori", "Batagarawa", "Batsari", "Baure", "Bindawa", "Charanchi", "Dandume", "Danja", "Dan Musa", "Daura", "Dutsi", "Dutsin-Ma", "Faskari", "Funtua", "Ingawa", "Jibia", "Kafur", "Kaita", "Kankara", "Kankia", "Katsina", "Kurfi", "Kusada", "Mai'Adua", "Malumfashi", "Mani", "Mashi", "Matazu", "Musawa", "Rimi", "Sabuwa", "Safana", "Sandamu", "Zango"],
  "Kebbi": ["Aleiro", "Arewa Dandi", "Argungu", "Augie", "Bagudo", "Birnin Kebbi", "Bunza", "Dandi", "Fakai", "Gwandu", "Jega", "Kalgo", "Koko/Besse", "Ngaski", "Sakaba", "Shanga", "Suru", "Wasagu/Danko", "Yauri", "Zuru"],
  "Kogi": ["Adavi", "Ajaokuta", "Ancpa", "Bassa", "Dekina", "Ibaji", "Idah", "Igalamela-Odolu", "Ijumu", "Kabba/Bunu", "Kogi", "Lokoja", "Mopa-Muro", "Ofu", "Ogori/Magongo", "Okehi", "Okene", "Olamaboro", "Omala", "Yagba East", "Yagba West"],
  "Kwara": ["Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West", "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Pategi"],
  "Lagos": ["Agege", "Ajeromi-Ifelodun", "Alimosho", "Amuwo-Odofin", "Apapa", "Badagry", "Epe", "Eti-Osa", "Ibeju-Lekki", "Ifako-Ijaiye", "Ikeja", "Ikorodu", "Kosofe", "Lagos Island", "Lagos Mainland", "Mushin", "Ojo", "Oshodi-Isolo", "Shomolu", "Surulere"],
  "Nasarawa": ["Akwanga", "Awe", "Doma", "Karu", "Keana", "Keffi", "Kokona", "Lafia", "Nasarawa", "Nasarawa Eggon", "Obi", "Toto", "Wamba"],
  "Niger": ["Agaie", "Agwara", "Bida", "Borgu", "Bosso", "Chanchaga", "Edati", "Gbako", "Gurara", "Katcha", "Kontagora", "Lapai", "Lavun", "Magama", "Mariga", "Mashegu", "Mokwa", "Moya", "Paikoro", "Rafi", "Rijau", "Shiroro", "Suleja", "Tafa", "Wushishi"],
  "Ogun": ["Abeokuta North", "Abeokuta South", "Ado-Odo/Ota", "Ewekoro", "Ifo", "Ijebu East", "Ijebu North", "Ijebu North East", "Ijebu Ode", "Ikenne", "Imeko Afon", "Ipokia", "Obafemi Owode", "Odeda", "Odogbolu", "Ogun Waterside", "Remo North", "Shagamu"],
  "Ondo": ["Akoko North-East", "Akoko North-West", "Akoko South-East", "Akoko South-West", "Akure North", "Akure South", "Ese Odo", "Idanre", "Ifedore", "Ilaje", "Ile Oluji/Okeigbo", "Irele", "Odigbo", "Okitipupa", "Ondo East", "Ondo West", "Ose", "Owo"],
  "Osun": ["Atakunmosa East", "Atakunmosa West", "Aiyedaade", "Aiyedire", "Boluwaduro", "Boripe", "Ede North", "Ede South", "Egbedore", "Ejigbo", "Ife Central", "Ife East", "Ife North", "Ife South", "Ifedayo", "Ifelodun", "Ila", "Ilesa East", "Ilesa West", "Irepodun", "Irewole", "Isokan", "Iwo", "Obokun", "Odo Otin", "Ola Oluwa", "Olorunda", "Oriade", "Orolu", "Osogbo"],
  "Oyo": ["Afijio", "Akinyele", "Atiba", "Atisbo", "Egbeda", "Ibadan North", "Ibadan North-East", "Ibadan North-West", "Ibadan South-East", "Ibadan South-West", "Ibarapa Central", "Ibarapa East", "Ibarapa North", "Ido", "Irepo", "Iseyin", "Itesiwaju", "Iwajowa", "Kajola", "Lagelu", "Ogbomosho North", "Ogbomosho South", "Ogo Oluwa", "Olorunsogo", "Oluyole", "Ona Ara", "Orelope", "Ori Ire", "Oyo East", "Oyo West", "Saki East", "Saki West", "Surulere"],
  "Plateau": ["Barkin Ladi", "Bassa", "Bokkos", "Jos East", "Jos North", "Jos South", "Kanam", "Kanke", "Langtang North", "Langtang South", "Mangu", "Mikang", "Pankshin", "Qua'an Pan", "Riyom", "Shendam", "Wase"],
  "Rivers": ["Abua/Odual", "Ahoada East", "Ahoada West", "Akuku-Toru", "Andoni", "Asari-Toru", "Bonny", "Degema", "Eleme", "Emohua", "Etche", "Gokana", "Ikwerre", "Khana", "Obio/Akpor", "Ogba/Egbema/Ndoni", "Ogu/Bolo", "Okrika", "Omuma", "Opobo/Nkoro", "Port Harcourt", "Tai"],
  "Sokoto": ["Binji", "Bodinga", "Dange Shuni", "Gada", "Goronyo", "Gudu", "Gwadabawa", "Illela", "Isa", "Kebbe", "Kware", "Rabah", "Sabon Birni", "Shagari", "Silame", "Sokoto North", "Sokoto South", "Tambuwal", "Tangaza", "Tureta", "Wamako", "Wurno", "Yabo"],
  "Taraba": ["Ardo Kola", "Bali", "Dossa", "Gashaka", "Gassol", "Ibi", "Jalingo", "Karim Lamido", "Kurmi", "Lau", "Sardauna", "Takum", "Ussa", "Wukari", "Yorro", "Zing"],
  "Yobe": ["Bade", "Bursari", "Damaturu", "Fika", "Fune", "Geidam", "Gujba", "Gulani", "Jakusko", "Karasuwa", "Machina", "Nangere", "Nguru", "Potiskum", "Tarmuwa", "Yunusari", "Yusufari"],
  "Zamfara": ["Anka", "Bakura", "Birnin Magaji/Kiyaw", "Bukkuyum", "Bungudu", "Gummi", "Gusau", "Kaura Namoda", "Maradun", "Maru", "Shinkafi", "Talata Mafara", "Tsafe", "Zurmi"],
};

type Profile = {
  id: string;
  full_name: string | null;
  role: string | null;
  recipient_code: string | null;
  shop_name?: string | null;
  seller_state?: string | null;
  phone_number?: string | null;
  personal_address?: string | null;
  nin?: string | null;
  aba_lga?: string | null;
  aba_market_or_street?: string | null;
  aba_shop_number?: string | null;
  permit_or_cac_ref?: string | null;
  cac_business_name?: string | null;
  cac_cert_url?: string | null;
  bank_account_name?: string | null;
  available_balance?: number | null;
  bank_code?: string | null;
  account_number?: string | null;
  shop_proof_url?: string | null;
  face_snapshot_url?: string | null;
  face_signature?: number[] | null;
  verification_status?: string | null;
  aba_verified?: boolean | null;
  confirmed_by_admin?: string | null;
  verified_at?: string | null;
};

type Product = {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  category?: string | null;
  image_url?: string | null;
  base_price: number;
  former_price?: number | null;
  max_price?: number | null;
  moq: number;
  created_at: string;
  gallery_urls?: string[] | null;
  specs?: string | null;
  what_it_is?: string | null;
  brand?: string | null;
  model_name?: string | null;
  warranty_info?: string | null;
};

type ProductReview = {
  id: string;
  product_id: string;
  user_id: string;
  reviewer_name: string | null;
  rating: number;
  comment: string;
  created_at: string;
};

type Conversation = {
  id: string;
  product_id: string | null;
  buyer_id: string;
  seller_id: string;
  products?: { title: string } | null;
};

type AdminSupportMessage = {
  id: string;
  sender_id: string;
  sender_role: "buyer" | "seller" | string;
  sender_name: string | null;
  sender_email: string | null;
  subject: string;
  message: string;
  status: "open" | "resolved" | string;
  created_at: string;
};

type OrderComplaint = {
  id: string;
  conversation_id: string;
  order_id: string | null;
  buyer_id: string;
  seller_id: string;
  reason: string;
  details: string;
  evidence_url: string | null;
  status: "open" | "resolved" | string;
  created_at: string;
};

type AdminNotification = {
  id: string;
  category: string;
  reference_id: string | null;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  type: "text" | "payment_request" | "media" | "product_inquiry" | "complaint";
  content: string | null;
  metadata: {
    order_id?: string;
    unit_price?: number;
    quantity?: number;
    total_amount?: number;
    status?: string;
    progress_stage?: "packaging" | "shipping" | "intransit" | "delivered";
    progress_note?: string;
    progress_updated_at?: string;
    media_url?: string;
    media_kind?: "image" | "video";
    media_name?: string;
    product_id?: string;
    product_title?: string;
    product_price?: number;
    product_former_price?: number | null;
    product_max_price?: number | null;
    product_moq?: number;
    product_category?: string;
    product_image?: string;
    complaint_id?: string;
    complaint_reason?: string;
    complaint_details?: string;
    complaint_evidence_url?: string;
    reply_to?: {
      id: string;
      sender_id: string;
      content: string;
      quoted_text?: string;
    } | null;
    reactions?: Record<string, string[]>;
    complaint_status?: "open" | "resolved";
    is_disputed?: boolean;
  } | null;
  created_at: string;
};

type PendingIntent =
  | { type: "start_selling" }
  | { type: "bargain_product"; product: Product }
  | { type: "review_product"; product: Product }
  | { type: "pay_order"; orderId: string }
  | null;

const CATEGORY_LIST = [
  { name: "All Categories", icon: Store },
  { name: "Apparel & Accessories", icon: Shirt },
  { name: "Consumer Electronics", icon: Smartphone },
  { name: "Jewelry, Eyewear & Watches", icon: Watch },
  { name: "Sports & Entertainment", icon: Dumbbell },
  { name: "Packaging & Printing", icon: Package },
  { name: "Building & Power", icon: Zap },
];

const SELLER_CATEGORIES = CATEGORY_LIST.filter((c) => c.name !== "All Categories").map(
  (c) => c.name
);

const inputCls =
  "w-full bg-white text-black placeholder:text-neutral-500 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600";

function inferCategory(p: Product): string {
  if (p.category && p.category.trim().length > 0) return p.category.trim();
  const text = `${p.title} ${p.description || ""}`.toLowerCase();
  if (/(watch|ring|glasses|eyewear|jewelry|chain)/.test(text)) {
    return "Jewelry, Eyewear & Watches";
  }
  if (/(phone|iphone|laptop|charger|cable|tv|camera|electronic|gadget|speaker)/.test(text)) {
    return "Consumer Electronics";
  }
  if (/(shirt|shoe|wear|cloth|fabric|dress|bag|apparel|fashion|wig|hair)/.test(text)) {
    return "Apparel & Accessories";
  }
  if (/(ball|sport|gym|fitness|game|toy)/.test(text)) {
    return "Sports & Entertainment";
  }
  if (/(box|package|bag|label|print|bottle|cup)/.test(text)) {
    return "Packaging & Printing";
  }
  if (/(solar|inverter|generator|cement|pipe|power|build|machine)/.test(text)) {
    return "Building & Power";
  }
  return "Consumer Electronics";
}

type ParsedSlashPrice = {
  currentPrice: number;
  formerPrice: number | null;
  hasSlash: boolean;
};

function parseSlashPriceInput(rawInput: string, explicitFormerInput?: string): ParsedSlashPrice {
  const cleaned = rawInput.replace(/[₦,\s]/g, "").trim();
  const explicitFormerClean = (explicitFormerInput || "").replace(/[₦,\s]/g, "").trim();
  const explicitFormerNum = Number(explicitFormerClean);

  if (cleaned.includes("/")) {
    const parts = cleaned.split("/").map((s) => Number(s.trim()));
    const first = Number.isFinite(parts[0]) && parts[0] > 0 ? parts[0] : 0;
    const second = Number.isFinite(parts[1]) && parts[1] > 0 ? parts[1] : 0;

    if (first > 0 && second > 0) {
      // e.g. "25000 / 18000" -> former = 25000, current = 18000
      return {
        formerPrice: first,
        currentPrice: second,
        hasSlash: true,
      };
    }
    if (first > 0) {
      return {
        formerPrice:
          Number.isFinite(explicitFormerNum) && explicitFormerNum > first
            ? explicitFormerNum
            : null,
        currentPrice: first,
        hasSlash: true,
      };
    }
  }

  const single = Number(cleaned);
  return {
    formerPrice:
      Number.isFinite(explicitFormerNum) && explicitFormerNum > single
        ? explicitFormerNum
        : null,
    currentPrice: Number.isFinite(single) && single > 0 ? single : 0,
    hasSlash: false,
  };
}

function getEffectiveFormerPrice(p: Product): number | null {
  if (typeof p.former_price === "number" && Number(p.former_price) > Number(p.base_price)) {
    return Number(p.former_price);
  }
  const match = (p.description || "").match(/\[former_price:(\d+(?:\.\d+)?)\]/i);
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed > Number(p.base_price)) {
      return parsed;
    }
  }
  return null;
}

function extractEmbeddedProductMeta(rawDesc: string | null | undefined): {
  plainDescription: string;
  brand: string;
  modelName: string;
  warrantyInfo: string;
  whatItIs: string;
  specs: string;
  galleryUrls: string[];
} {
  const fallbackText = (rawDesc || "").trim();
  const marker = "\n---BUYCOM_META---\n";
  if (!fallbackText.includes(marker)) {
    return {
      plainDescription: fallbackText,
      brand: "",
      modelName: "",
      warrantyInfo: "",
      whatItIs: "",
      specs: "",
      galleryUrls: [],
    };
  }
  const [head, jsonPart] = fallbackText.split(marker);
  try {
    const parsed = JSON.parse(jsonPart);
    return {
      plainDescription: (head || "").trim(),
      brand: typeof parsed.brand === "string" ? parsed.brand : "",
      modelName: typeof parsed.model_name === "string" ? parsed.model_name : "",
      warrantyInfo: typeof parsed.warranty_info === "string" ? parsed.warranty_info : "",
      whatItIs: typeof parsed.what_it_is === "string" ? parsed.what_it_is : "",
      specs: typeof parsed.specs === "string" ? parsed.specs : "",
      galleryUrls: Array.isArray(parsed.gallery_urls)
        ? parsed.gallery_urls.filter((x: unknown): x is string => typeof x === "string")
        : [],
    };
  } catch {
    return {
      plainDescription: (head || fallbackText).trim(),
      brand: "",
      modelName: "",
      warrantyInfo: "",
      whatItIs: "",
      specs: "",
      galleryUrls: [],
    };
  }
}

function getProductGalleryImages(prod: Product): string[] {
  const rawList: string[] = [];
  if (Array.isArray(prod.gallery_urls)) {
    rawList.push(...prod.gallery_urls);
  }
  if (prod.image_url) {
    rawList.unshift(prod.image_url);
  }
  const parsedMeta = extractEmbeddedProductMeta(prod.description);
  if (parsedMeta.galleryUrls.length > 0) {
    rawList.push(...parsedMeta.galleryUrls);
  }
  const cleaned = rawList
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .filter(Boolean);
  return Array.from(new Set(cleaned));
}

function computeCustomCommission(amountNgn: number): number {
  const amt = Number(amountNgn) || 0;
  if (amt <= 0) return 0;
  if (amt <= 10000) return Math.round(amt * 0.1 * 100) / 100;
  if (amt <= 50000) return 1500;
  if (amt <= 100000) return 2000;
  if (amt <= 150000) return 2500;
  if (amt <= 200000) return 3000;
  if (amt <= 400000) return 4000;
  if (amt <= 500000) return 5000;
  if (amt <= 700000) return 6000;
  return 10000;
}

function extractMediaSources(raw: string): string[] {
  if (!raw) return [];
  const lines = raw.split(/\r?\n/);
  const out: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (
      trimmed.startsWith("data:image/") ||
      trimmed.startsWith("data:video/") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/")
    ) {
      out.push(trimmed);
      continue;
    }
    if (/^[A-Za-z0-9+/=]{120,}$/.test(trimmed)) {
      out.push(`data:image/jpeg;base64,${trimmed}`);
      continue;
    }
    const commaParts = trimmed.split(",");
    for (const part of commaParts) {
      const p = part.trim();
      if (
        p.startsWith("data:image/") ||
        p.startsWith("data:video/") ||
        p.startsWith("https://") ||
        p.startsWith("http://") ||
        p.startsWith("/")
      ) {
        out.push(p);
      } else if (/^[A-Za-z0-9+/=]{120,}$/.test(p)) {
        out.push(`data:image/jpeg;base64,${p}`);
      }
    }
  }
  return Array.from(new Set(out));
}

function isVideoMediaSource(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith("data:video/") ||
    /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(lower)
  );
}

function extractImageSources(raw: string): string[] {
  if (!raw) return [];
  const lines = raw.split(/\r?\n/);
  const out: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (
      trimmed.startsWith("data:image/") ||
      trimmed.startsWith("data:video/") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/")
    ) {
      out.push(trimmed);
      continue;
    }
    const commaParts = trimmed.split(",");
    for (const part of commaParts) {
      const p = part.trim();
      if (
        p.startsWith("data:image/") ||
        p.startsWith("data:video/") ||
        p.startsWith("https://") ||
        p.startsWith("http://") ||
        p.startsWith("/")
      ) {
        out.push(p);
      }
    }
  }
  return Array.from(new Set(out));
}

function parseSellerProductExtras(rawDesc: string | null | undefined): {
  baseDesc: string;
  spec: string;
  moreDetails: string;
  moreImages: string[];
} {
  const cleaned = stripInternalPriceTag(rawDesc || "");
  const markerMatch = cleaned.match(/(?:\n|\\n)===BUYCOM_SPEC===(?:\n|\\n)/);
  if (!markerMatch || markerMatch.index === undefined) {
    return { baseDesc: cleaned.trim(), spec: "", moreDetails: "", moreImages: [] };
  }
  const head = cleaned.slice(0, markerMatch.index);
  const afterMarker = cleaned.slice(markerMatch.index + markerMatch[0].length);
  const braceStart = afterMarker.indexOf("{");

  let jsonSlice = afterMarker.trim();
  if (braceStart !== -1) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = braceStart; i < afterMarker.length; i++) {
      const ch = afterMarker[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (ch === "{") depth++;
        else if (ch === "}") {
          depth--;
          if (depth === 0) {
            jsonSlice = afterMarker.slice(braceStart, i + 1);
            break;
          }
        }
      }
    }
  }

  try {
    const data = JSON.parse(jsonSlice);
    const rawList = Array.isArray(data.moreImages)
      ? data.moreImages
      : typeof data.moreImages === "string"
        ? [data.moreImages]
        : [];
    const list: string[] = [];
    for (const item of rawList) {
      if (typeof item === "string") {
        list.push(...extractMediaSources(item));
      }
    }
    return {
      baseDesc: head.trim(),
      spec: typeof data.spec === "string" ? data.spec : "",
      moreDetails: typeof data.moreDetails === "string" ? data.moreDetails : "",
      moreImages: Array.from(new Set(list)),
    };
  } catch {
    return {
      baseDesc: head.trim(),
      spec: "",
      moreDetails: "",
      moreImages: extractMediaSources(jsonSlice),
    };
  }
}

function packSellerProductExtras(
  _baseDesc: string,
  spec: string,
  moreDetails: string,
  moreImagesRaw: string
): string {
  const s = spec.trim();
  const m = moreDetails.trim();
  const imgs = extractMediaSources(moreImagesRaw);
  if (!s && !m && imgs.length === 0) return "";
  return `\n===BUYCOM_SPEC===\n${JSON.stringify({
    spec: s,
    moreDetails: m,
    moreImages: imgs,
  })}`;
}

function stripInternalPriceTag(desc: string | null): string {
  if (!desc) return "";
  return desc.replace(/\s*\[former_price:\d+(?:\.\d+)?\]\s*/gi, " ").trim();
}

function getFallbackProductImage(category: string, index: number): string {
  const map: Record<string, string[]> = {
    "Consumer Electronics": [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80",
    ],
    "Apparel & Accessories": [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
    ],
    "Jewelry, Eyewear & Watches": [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
    ],
    "Sports & Entertainment": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80",
    ],
    "Packaging & Printing": [
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
    ],
    "Building & Power": [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80",
    ],
  };
  const list = map[category] || map["Consumer Electronics"];
  return list[index % list.length];
}

export default function BuyComPage() {
  const [sessionUser, setSessionUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sellerProfiles, setSellerProfiles] = useState<Record<string, Profile>>({});
  const [authLoading, setAuthLoading] = useState(true);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string>(
    "Sign in with your Google account to continue."
  );
  const [pendingIntent, setPendingIntent] = useState<PendingIntent>(null);

  const [activeTab, setActiveTab] = useState<"market" | "chats" | "admin_disputes">("market");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, ProductReview[]>>({});
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [msgText, setMsgText] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ msg: Message; excerpt: string } | null>(null);

  const DEFAULT_SCAM_WARNING =
    "Make sure that all chats are done here and also ensure all payments are done in this app—if not, it's a scam.";

  type RoleScrollerMsg = {
    id: string;
    audience: "buyer" | "seller" | "all";
    text: string;
  };

  const DEFAULT_SCROLLER_MSGS: RoleScrollerMsg[] = [
    {
      id: "buyer-msg-1",
      audience: "buyer",
      text: "Buyer Notice: Bargain and pay strictly inside BuyandSellers.com escrow—never pay outside the app.",
    },
    {
      id: "buyer-msg-2",
      audience: "buyer",
      text: "Buyer Tip: Confirm delivery only after receiving your order, or raise a complaint right away.",
    },
    {
      id: "seller-msg-1",
      audience: "seller",
      text: "Seller Notice: Keep all buyer chats and escrow payment requests inside BuyandSellers.com.",
    },
    {
      id: "seller-msg-2",
      audience: "seller",
      text: "Seller Tip: Update order progress promptly so buyers confirm delivery and release your balance.",
    },
  ];

  const [scamWarning, setScamWarning] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_SCAM_WARNING;
    try {
      const val = window.localStorage.getItem("buycom_scam_warning_v1");
      return val !== null ? val : DEFAULT_SCAM_WARNING;
    } catch {
      return DEFAULT_SCAM_WARNING;
    }
  });
  const [scamWarningInput, setScamWarningInput] = useState<string>(scamWarning);

  const [scrollerMsgs, setScrollerMsgs] = useState<RoleScrollerMsg[]>(() => {
    if (typeof window === "undefined") return DEFAULT_SCROLLER_MSGS;
    try {
      const raw = window.localStorage.getItem("buycom_role_scroller_v1");
      if (!raw) return DEFAULT_SCROLLER_MSGS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SCROLLER_MSGS;
    } catch {
      return DEFAULT_SCROLLER_MSGS;
    }
  });
  const [newScrollerAudience, setNewScrollerAudience] = useState<"buyer" | "seller" | "all">("buyer");
  const [newScrollerText, setNewScrollerText] = useState<string>("");
  const [editingScrollerId, setEditingScrollerId] = useState<string | null>(null);
  const [editingScrollerText, setEditingScrollerText] = useState<string>("");
  const [chatMediaFile, setChatMediaFile] = useState<File | null>(null);
  const [chatMediaPreviewUrl, setChatMediaPreviewUrl] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Product Reviews & Comments modal state
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewBusy, setReviewBusy] = useState<boolean>(false);

  // Start Selling / Aba Shop Verification state
  const [showStartSellingModal, setShowStartSellingModal] = useState(false);
  const [sellerOnboardingStep, setSellerOnboardingStep] = useState<"personal" | "shop">("personal");
  const [sellerFullName, setSellerFullName] = useState("");
  const [sellerShopName, setSellerShopName] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");
  const [sellerAddress, setSellerAddress] = useState("");
  const [sellerNin, setSellerNin] = useState("");
  const [sellerBankAccountName, setSellerBankAccountName] = useState("");
  const [sellerBankCode, setSellerBankCode] = useState("058");
  const [sellerAcctNumber, setSellerAcctNumber] = useState("");
  const [sellerState, setSellerState] = useState("Abia");
  const [abaLga, setAbaLga] = useState("Aba South");
  const [abaMarketOrStreet, setAbaMarketOrStreet] = useState("");
  const [abaShopNumber, setAbaShopNumber] = useState("");
  const [sellerCacBusinessName, setSellerCacBusinessName] = useState("");
  const [cacCertFile, setCacCertFile] = useState<File | null>(null);
  const [cacCertUrl, setCacCertUrl] = useState<string>("");
  const [permitOrCacRef, setPermitOrCacRef] = useState("");
  const [shopProofFile, setShopProofFile] = useState<File | null>(null);
  const [shopProofUrl, setShopProofUrl] = useState<string>("");
  const [abaVerifiedFlag, setAbaVerifiedFlag] = useState<boolean>(false);
  const [abaVerificationStatus, setAbaVerificationStatus] = useState<string>("unverified");
  const [sellerStatusMsg, setSellerStatusMsg] = useState<string | null>(null);
  const [sellerVerifyBusy, setSellerVerifyBusy] = useState(false);
  const [sellerVerifyReport, setSellerVerifyReport] = useState<{
    fullyVerified: boolean;
    bank?: { checked: boolean; verified: boolean; accountName: string; nameMatches: boolean; message: string };
    identity?: { checked: boolean; verified: boolean; officialName: string; message: string };
    cac?: { checked: boolean; verified: boolean; registeredName: string; message: string };
  } | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMsg, setWithdrawMsg] = useState<string | null>(null);
  const [withdrawBusy, setWithdrawBusy] = useState(false);

  // Post / Edit Product modal state (sellers only)
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodTitle, setProdTitle] = useState("");
  const [prodCategory, setProdCategory] = useState(SELLER_CATEGORIES[0]);
  const [prodImageUrl, setProdImageUrl] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [sellerSpecInput, setSellerSpecInput] = useState("");
  const [sellerMoreDetailsInput, setSellerMoreDetailsInput] = useState("");
  const [sellerMoreImagesInput, setSellerMoreImagesInput] = useState("");
  const [viewedProduct, setViewedProduct] = useState<Product | null>(null);
  const [viewedImgIdx, setViewedImgIdx] = useState(0);
  const [prodPrice, setProdPrice] = useState("");
  const [prodFormerPrice, setProdFormerPrice] = useState("");
  const [prodMaxPrice, setProdMaxPrice] = useState("");
  const [prodMoq, setProdMoq] = useState("1");

  // Seller Payment Request modal
  const [showReqModal, setShowReqModal] = useState(false);
  const [agreedPrice, setAgreedPrice] = useState("");
  const [agreedQty, setAgreedQty] = useState("1");

  // Buyer Raise a Complaint modal state
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintReason, setComplaintReason] = useState("Item Not Received / Delayed");
  const [complaintDetails, setComplaintDetails] = useState("");
  const [complaintFile, setComplaintFile] = useState<File | null>(null);
  const [complaintBusy, setComplaintBusy] = useState(false);
  const [adminComplaints, setAdminComplaints] = useState<OrderComplaint[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>([]);
  const [loadingAdminQueue, setLoadingAdminQueue] = useState(false);
  const [adminSupportMessages, setAdminSupportMessages] = useState<AdminSupportMessage[]>([]);
  const [showContactAdminModal, setShowContactAdminModal] = useState(false);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportBusy, setSupportBusy] = useState(false);

  const isPlatformAdmin = (() => {
    if (profile?.role === "admin") return true;
    const userEmail = (sessionUser?.email || "").trim().toLowerCase();
    if (userEmail === "honourmoses@gmail.com") return true;
    const rawEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS || "";
    const allowed = rawEmails
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return Boolean(userEmail && allowed.includes(userEmail));
  })();

  const openComplaintCount = adminComplaints.filter((c) => c.status !== "resolved").length;
  const unreadAdminAlertsCount = adminNotifications.filter((n) => !n.is_read).length;

  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [inspectingSellerId, setInspectingSellerId] = useState<string | null>(null);
  const [dmTargetRole, setDmTargetRole] = useState<"seller" | "buyer">("seller");
  const [dmRecipientId, setDmRecipientId] = useState<string>("");
  const [dmManualBuyerId, setDmManualBuyerId] = useState<string>("");
  const [dmText, setDmText] = useState<string>("");
  const [dmStatusMsg, setDmStatusMsg] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [activeDetailImgIdx, setActiveDetailImgIdx] = useState<number>(0);
  const [prodBrand, setProdBrand] = useState<string>("");
  const [prodModel, setProdModel] = useState<string>("");
  const [prodWarranty, setProdWarranty] = useState<string>("");
  const [prodWhatItIs, setProdWhatItIs] = useState<string>("");
  const [prodSpecs, setProdSpecs] = useState<string>("");
  const [prodGalleryInput, setProdGalleryInput] = useState<string>("");
  const [confirmedKeys, setConfirmedKeys] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem("buycom_confirmed_deliveries_v1");
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [confirmedOrderIds, setConfirmedOrderIds] = useState<Record<string, boolean>>({});

  const isRegisteredSeller = Boolean(
    profile && (profile.role === "seller" || Boolean(profile.recipient_code))
  );

  useEffect(() => {
    loadPublicCatalog();

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setSessionUser(u ? { id: u.id, email: u.email } : null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setSessionUser(u ? { id: u.id, email: u.email } : null);
      setAuthLoading(false);
      if (u) setShowAuthModal(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sessionUser) {
      setProfile(null);
      setConversations([]);
      setSelectedConv(null);
      setMessages([]);
      setShowPostModal(false);
      setActiveTab("market");
      return;
    }
    loadProfile(sessionUser.id);
    loadConversations(sessionUser.id);
  }, [sessionUser]);

  useEffect(() => {
    if (!sessionUser || !pendingIntent) return;
    const intent = pendingIntent;
    setPendingIntent(null);

    if (intent.type === "start_selling") {
      openStartSellingFlow();
    } else if (intent.type === "bargain_product") {
      startBargainChat(intent.product);
    } else if (intent.type === "review_product") {
      setReviewProduct(intent.product);
    } else if (intent.type === "pay_order") {
      handleAcceptAndPay(intent.orderId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUser, pendingIntent]);

  useEffect(() => {
    if (!selectedConv) return;
    loadMessages(selectedConv.id);

    const channel = supabase
      .channel(`room-${selectedConv.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${selectedConv.id}`,
        },
        () => {
          loadMessages(selectedConv.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedConv]);

  async function loadPublicCatalog() {
    const [{ data: prodData }, { data: profData }, { data: revData }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select(
          "id, full_name, shop_name, seller_state, role, recipient_code, aba_lga, aba_market_or_street, aba_shop_number, permit_or_cac_ref, shop_proof_url, face_snapshot_url, face_signature, verification_status, aba_verified"
        ),
      supabase.from("product_reviews").select("*").order("created_at", { ascending: false }),
    ]);

    const profMap: Record<string, Profile> = {};
    for (const row of (profData as Profile[]) || []) {
      profMap[row.id] = row;
    }
    setSellerProfiles(profMap);

    const revMap: Record<string, ProductReview[]> = {};
    for (const r of (revData as ProductReview[]) || []) {
      if (!revMap[r.product_id]) revMap[r.product_id] = [];
      revMap[r.product_id].push(r);
    }
    setReviewsByProduct(revMap);

    const rawProducts = (prodData as Product[]) || [];
    const registeredProducts = rawProducts.filter(
      (p) =>
        Boolean(p.seller_id) &&
        (Object.keys(profMap).length === 0 || Boolean(profMap[p.seller_id]))
    );
    setProducts(registeredProducts);
  }

  async function loadProfile(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error || !data) {
      if (!data && !error) {
        await supabase
          .from("profiles")
          .upsert({ id: userId, role: "buyer" }, { onConflict: "id" });
        setProfile({ id: userId, full_name: null, role: "buyer", recipient_code: null });
      }
      return;
    }

    const row = data as Profile;
    setProfile(row);
    if (typeof row.full_name === "string") setSellerFullName(row.full_name);
    setSellerBankAccountName(typeof row.bank_account_name === "string" ? row.bank_account_name : "");
    if (typeof row.phone_number === "string") setSellerPhone(row.phone_number);
    if (typeof row.personal_address === "string") setSellerAddress(row.personal_address);
    if (typeof row.nin === "string") setSellerNin(row.nin);
    if (typeof row.shop_name === "string") setSellerShopName(row.shop_name);
    if (typeof row.seller_state === "string" && row.seller_state) setSellerState(row.seller_state);
    if (typeof row.aba_lga === "string" && row.aba_lga) setAbaLga(row.aba_lga);
    if (typeof row.aba_market_or_street === "string") setAbaMarketOrStreet(row.aba_market_or_street);
    if (typeof row.aba_shop_number === "string") setAbaShopNumber(row.aba_shop_number);
    setSellerCacBusinessName(typeof row.cac_business_name === "string" ? row.cac_business_name : "");
    if (typeof row.permit_or_cac_ref === "string") setPermitOrCacRef(row.permit_or_cac_ref);
    if (typeof row.shop_proof_url === "string") setShopProofUrl(row.shop_proof_url);
    setCacCertUrl(typeof row.cac_cert_url === "string" ? row.cac_cert_url : "");
    if (typeof (row as any).face_snapshot_url === "string") {
      setFaceSnapshotUrl((row as any).face_snapshot_url);
    }
    if (Array.isArray((row as any).face_signature)) {
      setFaceSignature((row as any).face_signature);
      setSavedFaceSignature((row as any).face_signature);
    }
    setAbaVerifiedFlag(Boolean(row.aba_verified || row.verification_status === "verified"));
    setAbaVerificationStatus(row.verification_status || "unverified");
  }

  async function loadAdminComplaintsAndAlerts() {
    if (!sessionUser || !isPlatformAdmin) return;
    setLoadingAdminQueue(true);
    try {
      const [{ data: compData }, { data: notifData }, { data: suppData }] = await Promise.all([
        supabase
          .from("order_complaints")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("admin_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("admin_support_messages")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);
      if (compData) setAdminComplaints(compData as OrderComplaint[]);
      if (notifData) setAdminNotifications(notifData as AdminNotification[]);
      if (suppData) setAdminSupportMessages(suppData as AdminSupportMessage[]);
    } finally {
      setLoadingAdminQueue(false);
    }
  }

  useEffect(() => {
    if (!sessionUser || !isPlatformAdmin) return;
    loadAdminComplaintsAndAlerts();

    const channel = supabase
      .channel("admin-complaint-alerts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "order_complaints" },
        () => {
          loadAdminComplaintsAndAlerts();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "admin_notifications" },
        () => {
          loadAdminComplaintsAndAlerts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUser, isPlatformAdmin]);

  function openContactAdminModal() {
    if (
      !requireAuth(
        "Please sign in first so we know whether your message is from a Buyer or Seller.",
        null
      )
    ) {
      return;
    }
    setShowContactAdminModal(true);
  }

  async function handleSendSupportToAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser) {
      requireAuth("Please sign in first to contact admin.", null);
      return;
    }

    const cleanSubject = supportSubject.trim();
    const cleanBody = supportMessage.trim();
    if (!cleanSubject || !cleanBody) return;

    const senderRole: "seller" | "buyer" = isRegisteredSeller ? "seller" : "buyer";
    const senderDisplayName =
      sellerFullName.trim() ||
      profile?.full_name ||
      sessionUser.email ||
      sessionUser.id.slice(0, 8);

    setSupportBusy(true);
    try {
      const { data: createdSupport, error } = await supabase
        .from("admin_support_messages")
        .insert({
          sender_id: sessionUser.id,
          sender_role: senderRole,
          sender_name: senderDisplayName,
          sender_email: sessionUser.email || null,
          subject: cleanSubject,
          message: cleanBody,
          status: "open",
        })
        .select("id")
        .maybeSingle();

      if (error) {
        alert(`Could not send message to admin: ${error.message}`);
        return;
      }

      await supabase.from("admin_notifications").insert({
        category: `support_${senderRole}`,
        reference_id: createdSupport?.id || null,
        title: `[${senderRole.toUpperCase()}] Contact Us: ${cleanSubject}`,
        body: `${senderDisplayName}: ${cleanBody}`,
        is_read: false,
      });

      setSupportSubject("");
      setSupportMessage("");
      setShowContactAdminModal(false);
      alert(
        `Sent to Admin under the ${
          senderRole === "seller" ? "Sellers" : "Buyers"
        } section. We will respond shortly.`
      );
      if (isPlatformAdmin) {
        await loadAdminComplaintsAndAlerts();
      }
    } finally {
      setSupportBusy(false);
    }
  }

  async function handleToggleSupportStatus(item: AdminSupportMessage, nextStatus: "open" | "resolved") {
    setActionBusy(`support:${item.id}`);
    try {
      await supabase
        .from("admin_support_messages")
        .update({ status: nextStatus })
        .eq("id", item.id);
      await loadAdminComplaintsAndAlerts();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleAdminToggleComplaintStatus(
    complaint: OrderComplaint,
    nextStatus: "open" | "resolved"
  ) {
    setActionBusy(`admin_comp:${complaint.id}`);
    try {
      await supabase
        .from("order_complaints")
        .update({ status: nextStatus })
        .eq("id", complaint.id);

      const { data: convMsgs } = await supabase
        .from("messages")
        .select("id, type, metadata")
        .eq("conversation_id", complaint.conversation_id);

      for (const m of convMsgs || []) {
        const meta = (m.metadata || {}) as Record<string, unknown>;
        if (meta.complaint_id === complaint.id) {
          await supabase
            .from("messages")
            .update({ metadata: { ...meta, complaint_status: nextStatus } })
            .eq("id", m.id);
        }
        if (
          m.type === "payment_request" &&
          (complaint.order_id ? meta.order_id === complaint.order_id : Boolean(meta.is_disputed))
        ) {
          await supabase
            .from("messages")
            .update({ metadata: { ...meta, is_disputed: nextStatus === "open" } })
            .eq("id", m.id);
        }
      }

      if (complaint.order_id) {
        await supabase
          .from("orders")
          .update({ status: nextStatus === "open" ? "disputed" : "paid_escrow" })
          .eq("id", complaint.order_id);
      }

      if (selectedConv?.id === complaint.conversation_id) {
        await loadMessages(complaint.conversation_id);
      }
      await loadAdminComplaintsAndAlerts();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleMarkAllAdminAlertsRead() {
    if (!isPlatformAdmin) return;
    await supabase
      .from("admin_notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    await loadAdminComplaintsAndAlerts();
  }

  async function handleAdminToggleVerifySeller(seller: Profile, skipConfirm = false) {
    if (!isPlatformAdmin) return;
    const currentlyVerified = Boolean(seller.aba_verified || seller.verification_status === "verified");
    const nextVerified = !currentlyVerified;
    const nextStatus = nextVerified ? "verified" : "unverified";
    const adminActorName =
      (profile?.full_name && profile.full_name.trim()) ||
      (sessionUser?.email && sessionUser.email.trim()) ||
      "Admin";

    if (nextVerified && !skipConfirm && typeof window !== "undefined") {
      const label = seller.shop_name || seller.full_name || seller.id.slice(0, 8);
      const ok = window.confirm(
        `Confirm you have reviewed "${label}"'s submitted details and verify this seller as ${adminActorName}?`
      );
      if (!ok) return;
    }

    const nextConfirmedBy = nextVerified ? adminActorName : null;
    const nextVerifiedAt = nextVerified ? new Date().toISOString() : null;

    setActionBusy(`verify-seller:${seller.id}`);
    try {
      let { data: updatedRows, error } = await supabase
        .from("profiles")
        .update({
          aba_verified: nextVerified,
          verification_status: nextStatus,
          confirmed_by_admin: nextConfirmedBy,
          verified_at: nextVerifiedAt,
        })
        .eq("id", seller.id)
        .select("id, aba_verified, verification_status");

      if (
        error &&
        (error.message.includes("confirmed_by_admin") || error.message.includes("verified_at"))
      ) {
        const fallback = await supabase
          .from("profiles")
          .update({
            aba_verified: nextVerified,
            verification_status: nextStatus,
          })
          .eq("id", seller.id)
          .select("id, aba_verified, verification_status");
        updatedRows = fallback.data;
        error = fallback.error;
      }

      if (error) {
        alert(
          `Could not update seller verification in Supabase: ${error.message}`
        );
        return;
      }

      if (!updatedRows || updatedRows.length === 0) {
        alert(
          "Seller verification did not persist in Supabase (0 rows updated). Add an RLS UPDATE policy on `profiles` allowing admins to update seller rows."
        );
        return;
      }

      setSellerProfiles((prev) => ({
        ...prev,
        [seller.id]: {
          ...(prev[seller.id] || seller),
          aba_verified: nextVerified,
          verification_status: nextStatus,
          confirmed_by_admin: nextConfirmedBy,
          verified_at: nextVerifiedAt,
        },
      }));

      if (nextVerified) {
        setInspectingSellerId(null);
      }

      await loadPublicCatalog();
      setSellerProfiles((prev) => ({
        ...prev,
        [seller.id]: {
          ...(prev[seller.id] || seller),
          aba_verified: nextVerified,
          verification_status: nextStatus,
          confirmed_by_admin: nextConfirmedBy,
          verified_at: nextVerifiedAt,
        },
      }));
      await loadAdminComplaintsAndAlerts();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleAdminSendDirectMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser || !isPlatformAdmin) return;

    const recipientId =
      dmTargetRole === "buyer" && dmManualBuyerId.trim()
        ? dmManualBuyerId.trim()
        : dmRecipientId.trim();
    const cleanText = dmText.trim();

    if (!recipientId) {
      setDmStatusMsg(
        dmTargetRole === "seller"
          ? "Please select a seller to message."
          : "Please select a buyer or enter a buyer user ID."
      );
      return;
    }
    if (!cleanText) {
      setDmStatusMsg("Please enter a message before sending.");
      return;
    }

    setActionBusy("admin-dm");
    setDmStatusMsg(null);
    try {
      const { data: existingRows } = await supabase
        .from("conversations")
        .select("*, products(title)")
        .or(
          `and(buyer_id.eq.${sessionUser.id},seller_id.eq.${recipientId}),and(buyer_id.eq.${recipientId},seller_id.eq.${sessionUser.id})`
        )
        .order("updated_at", { ascending: false })
        .limit(1);

      let convId: string | null =
        Array.isArray(existingRows) && existingRows.length > 0
          ? (existingRows[0] as Conversation).id
          : null;

      if (!convId) {
        const buyerId = dmTargetRole === "buyer" ? recipientId : sessionUser.id;
        const sellerId = dmTargetRole === "seller" ? recipientId : sessionUser.id;
        const { data: createdConv, error: convErr } = await supabase
          .from("conversations")
          .insert({
            buyer_id: buyerId,
            seller_id: sellerId,
          })
          .select("*, products(title)")
          .single();

        if (convErr || !createdConv) {
          setDmStatusMsg(
            `Could not start direct conversation: ${convErr?.message || "Unknown error"}`
          );
          return;
        }
        convId = (createdConv as Conversation).id;
      }

      const { error: msgErr } = await supabase.from("messages").insert({
        conversation_id: convId,
        sender_id: sessionUser.id,
        type: "text",
        content:
          dmTargetRole === "seller"
            ? `[Admin Direct Message to Seller] ${cleanText}`
            : `[Admin Personal Message to Buyer] ${cleanText}`,
      });

      if (msgErr) {
        setDmStatusMsg(`Could not send message: ${msgErr.message}`);
        return;
      }

      setDmText("");
      setDmStatusMsg(
        dmTargetRole === "seller"
          ? "Direct message sent to seller."
          : "Personal message sent to buyer."
      );

      await loadConversations(sessionUser.id);
      const { data: openedConv } = await supabase
        .from("conversations")
        .select("*, products(title)")
        .eq("id", convId)
        .maybeSingle();
      if (openedConv) {
        setSelectedConv(openedConv as Conversation);
        await loadMessages(convId);
        setActiveTab("chats");
      }
    } finally {
      setActionBusy(null);
    }
  }

  async function handleAdminDeleteSeller(seller: Profile) {
    if (!isPlatformAdmin) return;
    const label = seller.shop_name || seller.full_name || seller.id.slice(0, 8);
    const confirmed =
      typeof window === "undefined"
        ? true
        : window.confirm(
            `Delete seller "${label}"? This will also remove their listed products and seller profile.`
          );
    if (!confirmed) return;

    setActionBusy(`delete-seller:${seller.id}`);
    try {
      const { error: prodDelErr } = await supabase
        .from("products")
        .delete()
        .eq("seller_id", seller.id);
      if (prodDelErr) {
        alert(`Could not delete seller products: ${prodDelErr.message}`);
        return;
      }

      const { error: profDelErr } = await supabase
        .from("profiles")
        .delete()
        .eq("id", seller.id);

      if (profDelErr) {
        const { error: demoteErr } = await supabase
          .from("profiles")
          .update({
            role: "buyer",
            shop_name: null,
            aba_verified: false,
            verification_status: "unverified",
            recipient_code: null,
          })
          .eq("id", seller.id);
        if (demoteErr) {
          alert(`Could not delete seller: ${profDelErr.message}`);
          return;
        }
      }

      setSellerProfiles((prev) => {
        const next = { ...prev };
        delete next[seller.id];
        return next;
      });

      await loadPublicCatalog();
      await loadAdminComplaintsAndAlerts();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleOpenComplaintChat(complaint: OrderComplaint) {
    const { data: conv } = await supabase
      .from("conversations")
      .select("*, products(title)")
      .eq("id", complaint.conversation_id)
      .maybeSingle();
    if (conv) {
      setSelectedConv(conv as Conversation);
      await loadMessages(complaint.conversation_id);
      setActiveTab("chats");
    }
  }

  async function loadConversations(userId: string) {
    const { data } = await supabase
      .from("conversations")
      .select("*, products(title)")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order("updated_at", { ascending: false });
    const rows = (data as Conversation[]) || [];
    const seenPairs = new Set<string>();
    const deduped: Conversation[] = [];
    for (const row of rows) {
      const pairKey = `${row.buyer_id}:${row.seller_id}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      deduped.push(row);
    }
    setConversations(deduped);
  }

  async function loadMessages(conversationId: string) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    setMessages((data as Message[]) || []);
  }

  function requireAuth(reason: string, intent: PendingIntent): boolean {
    if (sessionUser) return true;
    setAuthPromptReason(reason);
    setPendingIntent(intent);
    setShowAuthModal(true);
    return false;
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) {
        setAuthError(error.message);
        setAuthBusy(false);
      }
    } catch (err: unknown) {
      setAuthError((err as Error).message);
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSelectedConv(null);
    setMessages([]);
    setShowPostModal(false);
    setActiveTab("market");
  }

  async function openStartSellingFlow() {
    if (
      !requireAuth(
        "Sign in with Google to register as a seller and list products.",
        { type: "start_selling" }
      )
    ) {
      return;
    }
    setSellerStatusMsg(null);
    setShowStartSellingModal(true);
  }

  function openSellerPostModal() {
    if (!sessionUser) {
      requireAuth("Sign in as a registered seller to post products.", {
        type: "start_selling",
      });
      return;
    }
    if (!isRegisteredSeller) {
      alert("Only registered sellers can post product listings. Complete Seller Setup first.");
      setShowStartSellingModal(true);
      return;
    }
    setShowPostModal(true);
  }

  function handleContinueToShopStep() {
    const cleanName = sellerFullName.trim();
    const cleanPhone = sellerPhone.trim();
    const cleanAddr = sellerAddress.trim();
    const cleanNin = sellerNin.replace(/\D/g, "");
    if (!cleanName || !cleanPhone || !cleanAddr) {
      setSellerStatusMsg("Please fill in your full name, phone number, and personal address first.");
      return;
    }
    if (cleanNin.length !== 11) {
      setSellerStatusMsg("Please enter a valid 11-digit NIN before proceeding to shop details.");
      return;
    }
    setSellerNin(cleanNin);
    setSellerStatusMsg(null);
    setSellerOnboardingStep("shop");
  }

  async function handleAutoVerifySeller() {
    if (!sessionUser) return;
    setSellerStatusMsg(null);
    setSellerVerifyBusy(true);
    try {
      const rawBank = sellerBankCode.trim().toLowerCase();
      const bankMap: Record<string, string> = {
        union: "032",
        "union bank": "032",
        gtb: "058",
        gtbank: "058",
        "guaranty trust": "058",
        access: "044",
        "access bank": "044",
        zenith: "057",
        "zenith bank": "057",
        uba: "033",
        firstbank: "011",
        "first bank": "011",
        fcmb: "214",
        stanbic: "221",
        sterling: "232",
        wema: "035",
        polaris: "076",
        fidelity: "070",
        kuda: "50211",
        opay: "999992",
        palmpay: "999991",
        moniepoint: "50515",
      };
      const resolvedBankCode = bankMap[rawBank] || sellerBankCode.trim();

      const res = await fetch("/api/verify-seller", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: sellerFullName.trim(),
          idType: "nin",
          idNumber: sellerNin.replace(/\D/g, ""),
          bankCode: resolvedBankCode,
          accountNumber: sellerAcctNumber.replace(/\D/g, ""),
          cacNumber: permitOrCacRef.trim(),
          cacBusinessName: sellerCacBusinessName.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSellerStatusMsg(data?.error || "Verification check failed.");
        return;
      }

      setSellerVerifyReport(data);

      if (data?.bank?.accountName) {
        setSellerBankAccountName(data.bank.accountName);
      }

      if (data?.fullyVerified) {
        setAbaVerifiedFlag(true);
        setAbaVerificationStatus("verified");
        setSellerStatusMsg("Bank account and name verified via Paystack! Payouts are now active for completed sales.");
      } else {
        setAbaVerifiedFlag(false);
        setAbaVerificationStatus("pending_review");
        setSellerStatusMsg(
          data?.bank?.message || "Bank account name must match your personal name to activate withdrawals."
        );
      }
    } catch {
      setSellerStatusMsg("Could not reach verification server.");
    } finally {
      setSellerVerifyBusy(false);
    }
  }

  const [faceSignature, setFaceSignature] = useState<number[] | null>(null);
  const [faceSnapshotDataUrl, setFaceSnapshotDataUrl] = useState<string | null>(null);
  const [faceSnapshotUrl, setFaceSnapshotUrl] = useState<string | null>(null);
  const [savedFaceSignature, setSavedFaceSignature] = useState<number[] | null>(null);
  const [savedAcctNumber, setSavedAcctNumber] = useState<string>("");
  const [savedBankCode, setSavedBankCode] = useState<string>("");
  const [savedFullName, setSavedFullName] = useState<string>("");
  const [faceModalOpen, setFaceModalOpen] = useState<boolean>(false);
  const [faceModalMode, setFaceModalMode] = useState<"enroll" | "verify_change">("enroll");
  const [pendingSaveAfterFace, setPendingSaveAfterFace] = useState<boolean>(false);

  const isSellerSetupVerified = Boolean(
    abaVerifiedFlag &&
      sellerFullName.trim().length >= 2 &&
      sellerNin.replace(/\D/g, "").length === 11 &&
      sellerAcctNumber.replace(/\D/g, "").length === 10 &&
      sellerBankCode.trim().length > 0 &&
      ((faceSignature && faceSignature.length > 0) || (savedFaceSignature && savedFaceSignature.length > 0))
  );

  function assertVerifiedBeforeListing(customMsg?: string): boolean {
    if (isSellerSetupVerified) return true;
    setSellerStatusMsg(
      customMsg ||
        "Cannot list a product yet: verify your full name, 11-digit NIN, bank account, and face scan first."
    );
    return false;
  }

  async function persistSellerProfileNow(overrideFaceSig?: number[] | null) {
    if (!sessionUser) return;
    setSellerStatusMsg(null);
    setActionBusy("seller_setup");
    try {
      const cleanName = sellerFullName.trim();
      const cleanShopName = sellerShopName.trim();
      const cleanPhone = sellerPhone.trim();
      const cleanAddr = sellerAddress.trim();
      const cleanNin = sellerNin.replace(/\D/g, "");
      const cleanShopNo = abaShopNumber.trim();
      const cleanMarketOrStreet = abaMarketOrStreet.trim();
      const cleanCacBusinessName = sellerCacBusinessName.trim();
      const cleanPermitRef = permitOrCacRef.trim();
      const activeFaceSig = overrideFaceSig !== undefined ? overrideFaceSig : faceSignature;

      if (!cleanName) {
        setSellerStatusMsg("Please enter a seller / store name.");
        return;
      }

      const hasFaceScan = Boolean(
        (activeFaceSig && activeFaceSig.length > 0) ||
          (faceSignature && faceSignature.length > 0) ||
          (savedFaceSignature && savedFaceSignature.length > 0)
      );
      if (!hasFaceScan) {
        setSellerStatusMsg("Cannot save seller profile: complete the required face scan first.");
        setPendingSaveAfterFace(false);
        setFaceModalMode("enroll");
        setFaceModalOpen(true);
        return;
      }

      if (cleanNin.length !== 11 || /^(\d)\1{10}$/.test(cleanNin)) {
        setSellerStatusMsg("Cannot save seller profile: enter a valid 11-digit NIN.");
        return;
      }

      const rawAcctCheck = sellerAcctNumber.replace(/\D/g, "");
      const rawBankCheck = sellerBankCode.trim();
      if (rawAcctCheck.length !== 10 || !rawBankCheck) {
        setSellerStatusMsg("Cannot save seller profile: select your bank and enter a 10-digit account number.");
        return;
      }

      if (!abaVerifiedFlag) {
        setSellerStatusMsg(
          "Cannot save seller profile: verify your bank account, NIN, and name match first."
        );
        return;
      }

      const rawBank = sellerBankCode.trim().toLowerCase();
      const bankMap: Record<string, string> = {
        union: "032",
        "union bank": "032",
        gtb: "058",
        gtbank: "058",
        "guaranty trust": "058",
        access: "044",
        "access bank": "044",
        zenith: "057",
        "zenith bank": "057",
        uba: "033",
        firstbank: "011",
        "first bank": "011",
        fcmb: "214",
        stanbic: "221",
        sterling: "232",
        wema: "035",
        polaris: "076",
        fidelity: "070",
        kuda: "50211",
        opay: "999992",
        palmpay: "999991",
        moniepoint: "50515",
      };
      const resolvedBankCode = bankMap[rawBank] || sellerBankCode.trim();
      const cleanBankAcctName = sellerBankAccountName.trim();
      const namesMatchForPayout = (personalName: string, acctName: string) => {
        const norm = (s: string) =>
          s
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .split(/\s+/)
            .filter(Boolean);
        const pTokens = norm(personalName);
        const aTokens = norm(acctName);
        if (pTokens.length < 2 || aTokens.length < 2) return false;
        const pSet = new Set(pTokens);
        const aSet = new Set(aTokens);
        const pInA = pTokens.filter((t) => aSet.has(t)).length;
        const aInP = aTokens.filter((t) => pSet.has(t)).length;
        return pInA >= Math.min(2, pTokens.length) && aInP >= Math.min(2, aTokens.length);
      };
      if (cleanBankAcctName && !namesMatchForPayout(cleanName, cleanBankAcctName)) {
        setSellerStatusMsg(
          `Bank account name ("${cleanBankAcctName}") must match your personal name ("${cleanName}").`
        );
        return;
      }
      const cleanAcct = sellerAcctNumber.replace(/\D/g, "");

      let uploadedProofUrl = shopProofUrl || null;
      let uploadedCacCertUrl = cacCertUrl || null;
      if (shopProofFile) {
        const ext = (shopProofFile.name.split(".").pop() || "jpg")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        const proofPath = `${sessionUser.id}/${Date.now()}-shop-proof.${ext || "jpg"}`;
        const { error: proofErr } = await supabase.storage
          .from("seller-verification")
          .upload(proofPath, shopProofFile, {
            contentType: shopProofFile.type || "image/jpeg",
            upsert: true,
          });
        if (!proofErr) {
          const { data: proofPub } = supabase.storage
            .from("seller-verification")
            .getPublicUrl(proofPath);
          uploadedProofUrl = proofPub.publicUrl;
          setShopProofUrl(uploadedProofUrl);
          setShopProofFile(null);
        }
      }

      if (cacCertFile) {
        const cacExt = (cacCertFile.name.split(".").pop() || "jpg")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        const cacPath = `${sessionUser.id}/${Date.now()}-cac-cert.${cacExt || "jpg"}`;
        const { error: cacErr } = await supabase.storage
          .from("seller-verification")
          .upload(cacPath, cacCertFile, {
            contentType: cacCertFile.type || "image/jpeg",
            upsert: true,
          });
        if (!cacErr) {
          const { data: cacPub } = supabase.storage
            .from("seller-verification")
            .getPublicUrl(cacPath);
          uploadedCacCertUrl = cacPub.publicUrl;
          setCacCertUrl(uploadedCacCertUrl);
          setCacCertFile(null);
        }
      }

      const hasAbaShopSubmission = Boolean(
        cleanCacBusinessName && cleanMarketOrStreet && (cleanPermitRef || uploadedCacCertUrl || uploadedProofUrl)
      );
      const nextStatus = abaVerifiedFlag
        ? "verified"
        : hasAbaShopSubmission
        ? "pending_review"
        : abaVerificationStatus || "unverified";

      const fullPayload: Record<string, unknown> = {
        id: sessionUser.id,
        full_name: cleanName,
        role: "seller",
      };
      if (cleanPhone) fullPayload.phone_number = cleanPhone;
      if (cleanAddr) fullPayload.personal_address = cleanAddr;
      if (cleanNin) fullPayload.nin = cleanNin;
      fullPayload.shop_name = cleanShopName || null;
      fullPayload.bank_account_name = cleanBankAcctName || null;
      if (sellerState) fullPayload.seller_state = sellerState;
      if (abaLga) fullPayload.aba_lga = abaLga;
      fullPayload.aba_market_or_street = cleanMarketOrStreet || null;
      fullPayload.aba_shop_number = cleanShopNo || null;
      fullPayload.cac_business_name = cleanCacBusinessName || null;
      fullPayload.permit_or_cac_ref = cleanPermitRef || null;
      if (uploadedProofUrl) fullPayload.shop_proof_url = uploadedProofUrl;
      if (uploadedCacCertUrl) fullPayload.cac_cert_url = uploadedCacCertUrl;
      fullPayload.verification_status = nextStatus;
      fullPayload.aba_verified = abaVerifiedFlag;
      if (activeFaceSig && activeFaceSig.length > 0) {
        fullPayload.face_signature = activeFaceSig;
        fullPayload.face_verified_at = new Date().toISOString();
      }

      const { error: profErr } = await supabase
        .from("profiles")
        .upsert(fullPayload, { onConflict: "id" });

      if (profErr) {
        throw new Error(profErr.message);
      }

      setSellerFullName(cleanName);
      setSavedFullName(cleanName);
      if (cleanAcct) setSavedAcctNumber(cleanAcct);
      if (resolvedBankCode) setSavedBankCode(resolvedBankCode);
      if (activeFaceSig && activeFaceSig.length > 0) {
        setFaceSignature(activeFaceSig);
        setSavedFaceSignature(activeFaceSig);
      }
      setAbaMarketOrStreet(cleanMarketOrStreet);
      setPermitOrCacRef(cleanPermitRef);
      setAbaShopNumber(cleanShopNo);
      if (cleanShopName) setSellerShopName(cleanShopName);
      setProfile((prev) => ({
        ...(prev || { id: sessionUser.id, role: "seller", recipient_code: null }),
        id: sessionUser.id,
        full_name: cleanName,
        shop_name: cleanShopName || null,
        seller_state: sellerState || null,
        aba_lga: abaLga || null,
        aba_market_or_street: cleanMarketOrStreet || null,
        aba_shop_number: cleanShopNo || null,
        permit_or_cac_ref: cleanPermitRef || null,
        role: "seller",
        phone_number: cleanPhone || prev?.phone_number || null,
        personal_address: cleanAddr || prev?.personal_address || null,
        nin: cleanNin || prev?.nin || null,
      }));
      setSellerProfiles((prev) => ({
        ...prev,
        [sessionUser.id]: {
          ...(prev[sessionUser.id] || { id: sessionUser.id, role: "seller", recipient_code: null }),
          id: sessionUser.id,
          full_name: cleanName,
          shop_name: cleanShopName || prev[sessionUser.id]?.shop_name || null,
          seller_state: sellerState || prev[sessionUser.id]?.seller_state || null,
          aba_lga: abaLga || prev[sessionUser.id]?.aba_lga || null,
          aba_market_or_street: cleanMarketOrStreet || null,
          aba_shop_number: cleanShopNo || null,
          permit_or_cac_ref: cleanPermitRef || null,
          role: "seller",
        },
      }));

      if (cleanAcct.length >= 10) {
        if (!/^\d+$/.test(resolvedBankCode)) {
          throw new Error(
            "Enter a numeric NIP bank code (e.g. 032 Union Bank, 058 GTB, 044 Access, 057 Zenith)."
          );
        }
        const { data, error } = await supabase.functions.invoke("create-seller-recipient", {
          body: {
            full_name: cleanName,
            bank_code: resolvedBankCode,
            account_number: cleanAcct,
          },
        });
        if (error) {
          let detail = error.message;
          const ctx = (error as { context?: Response }).context;
          if (ctx && typeof ctx.json === "function") {
            try {
              const body = await ctx.json();
              detail = body?.error || body?.message || JSON.stringify(body);
            } catch {
              // ignore parse error
            }
          }
          setSellerStatusMsg(
            `Profile saved for "${cleanName}", but payout bank setup failed: ${detail}`
          );
        } else if (data?.error) {
          setSellerStatusMsg(
            `Profile saved for "${cleanName}", but payout bank setup failed: ${String(data.error)}`
          );
        } else {
          setSellerStatusMsg(
            `Saved "${cleanName}" & payout bank verified (${data?.account_name || cleanName}).`
          );
        }
      } else {
        setSellerStatusMsg(`Saved seller name "${cleanName}"! You can now list products.`);
      }

      await loadProfile(sessionUser.id);
      await loadPublicCatalog();
    } catch (err: unknown) {
      setSellerStatusMsg(`Save failed: ${(err as Error).message}`);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleSaveSellerSetup(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser) return;

    const cleanName = sellerFullName.trim();
    const cleanAcct = sellerAcctNumber.replace(/\D/g, "");
    const cleanBank = sellerBankCode.trim();

    const sensitiveChanged = Boolean(
      (savedAcctNumber && cleanAcct && cleanAcct !== savedAcctNumber) ||
        (savedBankCode && cleanBank && cleanBank !== savedBankCode) ||
        (savedFullName && cleanName && cleanName.toLowerCase() !== savedFullName.toLowerCase())
    );

    const refSig = savedFaceSignature || faceSignature;
    if (sensitiveChanged && refSig && refSig.length > 0) {
      setPendingSaveAfterFace(true);
      setFaceModalMode("verify_change");
      setFaceModalOpen(true);
      return;
    }

    await persistSellerProfileNow();
  }

  function handleFaceScanVerified(result: FaceScanResult) {
    setFaceModalOpen(false);
    setFaceSignature(result.signature);
    if (result.snapshotDataUrl) setFaceSnapshotDataUrl(result.snapshotDataUrl);
    if (faceModalMode === "enroll") {
      setSellerStatusMsg("Face scan captured. Click Save Seller Profile to submit for admin & payout verification.");
      return;
    }
    if (pendingSaveAfterFace) {
      setPendingSaveAfterFace(false);
      void persistSellerProfileNow(result.signature);
    }
  }

  function resetProductForm() {
    setEditingProduct(null);
    setProdTitle("");
    setProdCategory(SELLER_CATEGORIES[0]);
    setProdImageUrl("");
    setProdDesc("");
    setSellerSpecInput("");
    setSellerMoreDetailsInput("");
    setSellerMoreImagesInput("");
    setProdBrand("");
    setProdModel("");
    setProdWarranty("");
    setProdWhatItIs("");
    setProdSpecs("");
    setProdGalleryInput("");
    setProdPrice("");
    setProdFormerPrice("");
    setProdMaxPrice("");
    setProdMoq("1");
  }

  function openEditProductModal(product: Product) {
    if (!sessionUser || product.seller_id !== sessionUser.id) {
      alert("You can only edit products that you listed.");
      return;
    }
    const existingFormer = getEffectiveFormerPrice(product);
    setEditingProduct(product);
    setProdTitle(product.title);
    setProdCategory(inferCategory(product));
    setProdImageUrl(product.image_url || "");
    const parsedExtras = parseSellerProductExtras(product.description);
    setProdDesc(parsedExtras.baseDesc);
    setSellerSpecInput(parsedExtras.spec);
    setSellerMoreDetailsInput(parsedExtras.moreDetails);
    setSellerMoreImagesInput(parsedExtras.moreImages.join("\n"));
    setProdPrice(
      existingFormer
        ? `${existingFormer} / ${product.base_price}`
        : String(product.base_price)
    );
    setProdFormerPrice(existingFormer ? String(existingFormer) : "");
    setProdMaxPrice(product.max_price ? String(product.max_price) : "");
    setProdMoq(String(product.moq || 1));
    setShowPostModal(true);
  }

  async function handleDeleteProduct(product: Product) {
    if (!sessionUser || product.seller_id !== sessionUser.id) {
      alert("You can only delete products that you listed.");
      return;
    }
    const confirmed = window.confirm(
      `Delete "${product.title}" from your listings? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionBusy(`delete:${product.id}`);
    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id)
        .eq("seller_id", sessionUser.id);

      if (error) {
        alert(`Could not delete product: ${error.message}`);
        return;
      }

      if (editingProduct?.id === product.id) {
        setShowPostModal(false);
        resetProductForm();
      }
      await loadPublicCatalog();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleSelectProductFiles(files: FileList | null, target: "main" | "more") {
    if (!files || files.length === 0) return;

    const readFileAsDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });

    const compressImageDataUrl = (raw: string) =>
      new Promise<string>((resolve) => {
        if (!raw.startsWith("data:image/")) {
          resolve(raw);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(raw);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.76));
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      });

    const dataUrlToBlob = async (dataUrl: string): Promise<Blob | null> => {
      try {
        const res = await fetch(dataUrl);
        return await res.blob();
      } catch {
        return null;
      }
    };

    const resolveSingleFile = async (file: File, idx: number): Promise<string> => {
      const rawUrl = await readFileAsDataUrl(file);
      if (!rawUrl) return "";

      if (file.type.startsWith("video/") || rawUrl.startsWith("data:video/")) {
        const safeOwner = sessionUser?.id || "anon";
        const ext = (file.name.split(".").pop() || "mp4").replace(/[^a-zA-Z0-9]/g, "") || "mp4";
        const contentType = file.type || "video/mp4";
        const blob = await dataUrlToBlob(rawUrl);
        if (blob) {
          const filePath = `${safeOwner}/${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
          const { error: uploadErr } = await supabase.storage
            .from("product-images")
            .upload(filePath, blob, { contentType, upsert: true });
          if (!uploadErr) {
            const { data: pub } = supabase.storage.from("product-images").getPublicUrl(filePath);
            if (pub?.publicUrl) return pub.publicUrl;
          }
        }
        return rawUrl;
      }

      const compressedDataUrl = await compressImageDataUrl(rawUrl);
      if (!compressedDataUrl) return "";
      const blob = await dataUrlToBlob(compressedDataUrl);
      if (!blob) return compressedDataUrl;

      const safeOwner = sessionUser?.id || "anon";
      const filePath = `${safeOwner}/${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(filePath, blob, { contentType: "image/jpeg", upsert: true });
      if (!uploadErr) {
        const { data: pub } = supabase.storage.from("product-images").getPublicUrl(filePath);
        if (pub?.publicUrl) return pub.publicUrl;
      }
      return compressedDataUrl;
    };

    try {
      const selected = Array.from(files).slice(0, 12);
      const settled = await Promise.allSettled(
        selected.map((file, idx) => resolveSingleFile(file, idx))
      );
      const resolvedUrls = settled
        .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
        .map((r) => r.value.trim())
        .filter(Boolean);

      if (resolvedUrls.length === 0) {
        alert("Could not process selected media file(s). Try another image or video.");
        return;
      }

      if (target === "main") {
        const firstNonVideo = resolvedUrls.find((u) => !isVideoMediaSource(u)) || resolvedUrls[0];
        if (firstNonVideo) {
          setProdImageUrl(firstNonVideo);
        }
        const extras = resolvedUrls.filter((u) => u !== firstNonVideo);
        if (extras.length > 0) {
          setSellerMoreImagesInput((prev) => {
            const existing = extractMediaSources(prev);
            return Array.from(new Set([...existing, ...extras])).join("\n");
          });
        }
      } else {
        setSellerMoreImagesInput((prev) => {
          const existing = extractMediaSources(prev);
          return Array.from(new Set([...existing, ...resolvedUrls])).join("\n");
        });
      }
    } catch {
      alert("Could not read selected media file(s). Try another file or paste a URL.");
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    if (!assertVerifiedBeforeListing()) return;
    e.preventDefault();
    if (!sessionUser) return;

    // Strict guard: buyers cannot post listings
    if (!isRegisteredSeller) {
      alert("Buyers cannot post listings. Register as a seller first.");
      setShowPostModal(false);
      setShowStartSellingModal(true);
      return;
    }

    const parsed = parseSlashPriceInput(prodPrice, prodFormerPrice);
    const price = parsed.currentPrice;
    const formerP = parsed.formerPrice;
    const maxP = Number(prodMaxPrice) > price ? Number(prodMaxPrice) : null;
    const moq = Number(prodMoq) || 1;
    if (!prodTitle.trim() || price <= 0) {
      alert("Enter a valid price (or Former / Current price with a slash, e.g. 25000 / 18000).");
      return;
    }

    const baseCleanDesc = stripInternalPriceTag(prodDesc).trim();
    const galleryList = prodGalleryInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const hasExtraRichInfo = Boolean(
      prodBrand.trim() ||
        prodModel.trim() ||
        prodWarranty.trim() ||
        prodWhatItIs.trim() ||
        prodSpecs.trim() ||
        galleryList.length > 0
    );
    const richDesc = hasExtraRichInfo
      ? `${baseCleanDesc}\n---BUYCOM_META---\n${JSON.stringify({
          brand: prodBrand.trim(),
          model_name: prodModel.trim(),
          warranty_info: prodWarranty.trim(),
          what_it_is: prodWhatItIs.trim(),
          specs: prodSpecs.trim(),
          gallery_urls: galleryList,
        })}`
      : baseCleanDesc;
    const extraPacked = packSellerProductExtras(
      "",
      sellerSpecInput,
      sellerMoreDetailsInput,
      sellerMoreImagesInput
    );
    const fullDesc = extraPacked ? `${richDesc}${extraPacked}` : richDesc;
    const encodedDesc = formerP
      ? `${fullDesc}${fullDesc ? " " : ""}[former_price:${formerP}]`
      : fullDesc;

    const resolvedSavedImage =
      prodImageUrl.trim() ||
      sellerMoreImagesInput
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean)[0] ||
      null;

    if (editingProduct) {
      if (editingProduct.seller_id !== sessionUser.id) {
        alert("You can only edit your own product listings.");
        return;
      }

      setActionBusy(`edit:${editingProduct.id}`);
      try {
        const { error } = await supabase
          .from("products")
          .update({
            title: prodTitle.trim(),
            description: encodedDesc,
            category: prodCategory,
            image_url: resolvedSavedImage,
            base_price: price,
            former_price: formerP,
            max_price: maxP,
            moq,
          })
          .eq("id", editingProduct.id)
          .eq("seller_id", sessionUser.id);

        if (error) {
          const { error: fallbackErr } = await supabase
            .from("products")
            .update({
              title: prodTitle.trim(),
              description: encodedDesc,
              image_url: resolvedSavedImage,
              base_price: price,
              moq,
            })
            .eq("id", editingProduct.id)
            .eq("seller_id", sessionUser.id);

          if (fallbackErr) {
            alert(`Could not update product: ${fallbackErr.message}`);
            return;
          }
        }

        const editedId = editingProduct.id;
        const savedSnapshot = {
          title: prodTitle.trim(),
          description: encodedDesc,
          category: prodCategory,
          image_url: resolvedSavedImage,
          base_price: price,
          former_price: formerP,
          max_price: maxP,
          moq,
        };
        resetProductForm();
        setShowPostModal(false);
        await loadPublicCatalog();
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editedId ? { ...item, ...savedSnapshot } : item
          )
        );
      } finally {
        setActionBusy(null);
      }
      return;
    }

    setActionBusy("create_product");
    try {
      const { data: insertedRows, error } = await supabase
        .from("products")
        .insert({
          seller_id: sessionUser.id,
          title: prodTitle.trim(),
          description: encodedDesc,
          category: prodCategory,
          image_url: resolvedSavedImage,
          base_price: price,
          former_price: formerP,
          max_price: maxP,
          moq,
        })
        .select("*");

      if (error) {
        const { data: fallbackRows, error: fallbackErr } = await supabase
          .from("products")
          .insert({
            seller_id: sessionUser.id,
            title: prodTitle.trim(),
            description: `[${prodCategory}] ${encodedDesc}`.trim(),
            image_url: resolvedSavedImage,
            base_price: price,
            moq,
          })
          .select("*");
        if (fallbackErr) {
          alert(`Could not post product: ${fallbackErr.message}`);
          return;
        }
        if (Array.isArray(fallbackRows) && fallbackRows[0]) {
          const createdRow = {
            ...fallbackRows[0],
            image_url: fallbackRows[0].image_url || resolvedSavedImage,
            category: fallbackRows[0].category || prodCategory,
          } as Product;
          setProducts((prev) => [createdRow, ...prev.filter((p) => p.id !== createdRow.id)]);
        }
      } else if (Array.isArray(insertedRows) && insertedRows[0]) {
        const createdRow = {
          ...insertedRows[0],
          image_url: insertedRows[0].image_url || resolvedSavedImage,
          category: insertedRows[0].category || prodCategory,
        } as Product;
        setProducts((prev) => [createdRow, ...prev.filter((p) => p.id !== createdRow.id)]);
      }

      resetProductForm();
      setShowPostModal(false);
      await loadPublicCatalog();
    } finally {
      setActionBusy(null);
    }
  }

  async function handleSubmitProductReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewProduct) return;

    if (
      !requireAuth(
        `Sign in with Google as a buyer to review "${reviewProduct.title}".`,
        { type: "review_product", product: reviewProduct }
      )
    ) {
      return;
    }
    if (!sessionUser) return;

    if (reviewProduct.seller_id === sessionUser.id) {
      alert("Sellers cannot review their own product.");
      return;
    }

    const text = reviewComment.trim();
    if (!text) return;

    setReviewBusy(true);
    try {
      const reviewerLabel =
        profile?.full_name?.trim() ||
        (sessionUser.email ? sessionUser.email.split("@")[0] : "Verified Buyer");

      const { error } = await supabase.from("product_reviews").insert({
        product_id: reviewProduct.id,
        user_id: sessionUser.id,
        reviewer_name: reviewerLabel,
        rating: reviewRating,
        comment: text,
      });

      if (error) {
        alert(`Could not post review: ${error.message}`);
        return;
      }

      setReviewComment("");
      setReviewRating(5);
      await loadPublicCatalog();
    } finally {
      setReviewBusy(false);
    }
  }

  async function pushProductCardToChat(convId: string, buyerId: string, product: Product) {
    // Avoid duplicating if the latest message in this chat is already this exact product inquiry
    const { data: latestMsg } = await supabase
      .from("messages")
      .select("id, metadata")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const latestMeta = (latestMsg?.metadata || {}) as Record<string, unknown>;
    if (latestMeta.product_id === product.id && latestMeta.product_title) {
      return;
    }

    const cat = inferCategory(product);
    const formerP = getEffectiveFormerPrice(product);
    const imgUrl =
      product.image_url && product.image_url.trim().length > 0
        ? product.image_url.trim()
        : getFallbackProductImage(cat, 0);

    const summaryText = `Interested in ordering: ${product.title} (₦${Number(
      product.base_price
    ).toLocaleString()} • MOQ: ${product.moq})`;

    const inquiryMeta = {
      product_id: product.id,
      product_title: product.title,
      product_price: Number(product.base_price),
      product_former_price: formerP,
      product_max_price: product.max_price ? Number(product.max_price) : null,
      product_moq: Number(product.moq || 1),
      product_category: cat,
      product_image: imgUrl,
    };

    const { error } = await supabase.from("messages").insert({
      conversation_id: convId,
      sender_id: buyerId,
      type: "product_inquiry",
      content: summaryText,
      metadata: inquiryMeta,
    });

    if (error) {
      // Fallback if messages.type only allows 'text' and 'payment_request'
      await supabase.from("messages").insert({
        conversation_id: convId,
        sender_id: buyerId,
        type: "text",
        content: summaryText,
        metadata: inquiryMeta,
      });
    }
  }

  async function startBargainChat(product: Product) {
    if (
      !requireAuth(
        `Sign in with Google as a buyer to bargain and order "${product.title}".`,
        { type: "bargain_product", product }
      )
    ) {
      return;
    }
    if (!sessionUser) return;

    if (product.seller_id === sessionUser.id) {
      alert("This is your own product listing.");
      return;
    }

    const { data: existingRows } = await supabase
      .from("conversations")
      .select("*, products(title)")
      .eq("buyer_id", sessionUser.id)
      .eq("seller_id", product.seller_id)
      .order("updated_at", { ascending: false })
      .limit(1);

    let conv = (existingRows && existingRows[0] ? existingRows[0] : null) as Conversation | null;
    if (!conv) {
      const { data: inserted } = await supabase
        .from("conversations")
        .insert({
          product_id: product.id,
          buyer_id: sessionUser.id,
          seller_id: product.seller_id,
        })
        .select("*, products(title)")
        .single();
      conv = inserted as Conversation;
    } else {
      const { data: updatedConv } = await supabase
        .from("conversations")
        .update({
          product_id: product.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", conv.id)
        .select("*, products(title)")
        .single();
      conv = (updatedConv || {
        ...conv,
        product_id: product.id,
        products: { ...(conv.products || {}), title: product.title },
      }) as Conversation;
    }

    if (conv) {
      await pushProductCardToChat(conv.id, sessionUser.id, product);
      await loadConversations(sessionUser.id);
      setSelectedConv(conv);
      await loadMessages(conv.id);
      setActiveTab("chats");
    }
  }

  function handleSelectChatMedia(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    e.target.value = "";
    if (!file) return;

    const isImg = file.type.startsWith("image/");
    const isVid = file.type.startsWith("video/");
    if (!isImg && !isVid) {
      alert("Please choose an image or video file.");
      return;
    }

    const maxBytes = isVid ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert(
        isVid
          ? "Video must be 50 MB or smaller."
          : "Image must be 10 MB or smaller."
      );
      return;
    }

    if (chatMediaPreviewUrl) {
      URL.revokeObjectURL(chatMediaPreviewUrl);
    }
    setChatMediaFile(file);
    setChatMediaPreviewUrl(URL.createObjectURL(file));
  }

  function clearChatMediaSelection() {
    if (chatMediaPreviewUrl) {
      URL.revokeObjectURL(chatMediaPreviewUrl);
    }
    setChatMediaFile(null);
    setChatMediaPreviewUrl(null);
  }

  const CHAT_EMOJIS = ["👍", "❤️", "😂", "🤝", "🔥"];

  function captureHighlightedOrFullReply(targetMsg: Message, containerEl?: HTMLElement | null) {
    let excerpt = (targetMsg.content || "").trim();
    if (typeof window !== "undefined") {
      const sel = window.getSelection();
      const selectedText = sel ? sel.toString().trim() : "";
      if (selectedText) {
        const anchorNode = sel?.anchorNode;
        const focusNode = sel?.focusNode;
        const insideBubble =
          !containerEl ||
          ((!anchorNode || containerEl.contains(anchorNode)) &&
            (!focusNode || containerEl.contains(focusNode)));
        if (insideBubble) {
          excerpt = selectedText;
        }
      }
    }
    if (!excerpt) return;
    setReplyTarget({ msg: targetMsg, excerpt: excerpt.slice(0, 240) });
  }

  async function handleToggleReaction(targetMsg: Message, emoji: string) {
    if (!sessionUser || !selectedConv) return;
    const currentReactions = (targetMsg.metadata?.reactions || {}) as Record<string, string[]>;
    const existingUsers = Array.isArray(currentReactions[emoji]) ? currentReactions[emoji] : [];
    const hasReacted = existingUsers.includes(sessionUser.id);

    const updatedUsers = hasReacted
      ? existingUsers.filter((uid) => uid !== sessionUser.id)
      : [...existingUsers, sessionUser.id];

    const nextReactions: Record<string, string[]> = { ...currentReactions };
    if (updatedUsers.length > 0) {
      nextReactions[emoji] = updatedUsers;
    } else {
      delete nextReactions[emoji];
    }

    const nextMeta: Message["metadata"] = {
      ...(targetMsg.metadata || {}),
      reactions: nextReactions,
    };

    setMessages((prev) =>
      prev.map((item) => (item.id === targetMsg.id ? { ...item, metadata: nextMeta } : item))
    );

    await supabase
      .from("messages")
      .update({ metadata: nextMeta })
      .eq("id", targetMsg.id);
  }

  async function sendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser || !selectedConv) return;

    const text = msgText.trim();
    const file = chatMediaFile;

    if (!text && !file) return;

    if (!file) {
      const activeReply = replyTarget;
      setMsgText("");
      setReplyTarget(null);
      await supabase.from("messages").insert({
        conversation_id: selectedConv.id,
        sender_id: sessionUser.id,
        type: "text",
        content: text,
        metadata: activeReply
          ? {
              reply_to: {
                id: activeReply.msg.id,
                sender_id: activeReply.msg.sender_id,
                content: activeReply.msg.content || "",
                quoted_text: activeReply.excerpt,
              },
            }
          : undefined,
      });
      return;
    }

    setUploadingMedia(true);
    try {
      const kind: "image" | "video" = file.type.startsWith("video/") ? "video" : "image";
      const ext = (file.name.split(".").pop() || (kind === "video" ? "mp4" : "jpg"))
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const filePath = `${selectedConv.id}/${sessionUser.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext || (kind === "video" ? "mp4" : "jpg")}`;

      const { error: uploadErr } = await supabase.storage
        .from("chat-media")
        .upload(filePath, file, {
          contentType: file.type || (kind === "video" ? "video/mp4" : "image/jpeg"),
          upsert: false,
        });

      if (uploadErr) {
        alert(`Could not upload ${kind}: ${uploadErr.message}`);
        return;
      }

      const { data: pubData } = supabase.storage.from("chat-media").getPublicUrl(filePath);
      const mediaUrl = pubData.publicUrl;

      const payload = {
        conversation_id: selectedConv.id,
        sender_id: sessionUser.id,
        type: "media" as const,
        content: text || (kind === "video" ? "Sent a video" : "Sent a photo"),
        metadata: {
          media_url: mediaUrl,
          media_kind: kind,
          media_name: file.name,
          ...(replyTarget
            ? {
                reply_to: {
                  id: replyTarget.msg.id,
                  sender_id: replyTarget.msg.sender_id,
                  content: replyTarget.msg.content || "",
                  quoted_text: replyTarget.excerpt,
                },
              }
            : {}),
        },
      };

      const { error: insertErr } = await supabase.from("messages").insert(payload);
      if (insertErr) {
        // Fallback if messages.type only permits 'text' and 'payment_request'
        const { error: fallbackErr } = await supabase.from("messages").insert({
          conversation_id: selectedConv.id,
          sender_id: sessionUser.id,
          type: "text",
          content: text || (kind === "video" ? "Sent a video" : "Sent a photo"),
          metadata: payload.metadata,
        });
        if (fallbackErr) {
          alert(`Could not send ${kind} message: ${fallbackErr.message}`);
          return;
        }
      }

      setMsgText("");
      setReplyTarget(null);
      clearChatMediaSelection();
      await loadMessages(selectedConv.id);
    } finally {
      setUploadingMedia(false);
    }
  }

  async function ensureOrderForMessage(msg: Message): Promise<string | null> {
    if (!selectedConv) return null;
    if (msg.metadata?.order_id) return msg.metadata.order_id;

    const unitPrice = Number(msg.metadata?.unit_price || 0);
    const qty = Number(msg.metadata?.quantity || 1);
    const total = Number(msg.metadata?.total_amount || unitPrice * qty || 0);
    if (total <= 0) return null;

    const commission = computeCustomCommission(total);
    const sellerPayout = Number((total - commission).toFixed(2));

    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id")
      .eq("message_id", msg.id)
      .maybeSingle();

    let orderId = existingOrder?.id as string | undefined;

    if (!orderId) {
      const { data: createdOrder, error: orderErr } = await supabase
        .from("orders")
        .insert({
          conversation_id: selectedConv.id,
          message_id: msg.id,
          buyer_id: selectedConv.buyer_id,
          seller_id: selectedConv.seller_id,
          agreed_unit_price: unitPrice || total,
          quantity: qty,
          total_amount: total,
          platform_commission: commission,
          seller_payout: sellerPayout,
          status: (msg.metadata?.status as string) || "pending",
        })
        .select("id")
        .single();

      if (orderErr || !createdOrder) {
        alert(`Could not create order record: ${orderErr?.message || "Unknown error"}`);
        return null;
      }
      orderId = createdOrder.id;
    }

    await supabase
      .from("messages")
      .update({
        metadata: {
          ...(msg.metadata || {}),
          order_id: orderId,
          unit_price: unitPrice || total,
          quantity: qty,
          total_amount: total,
          status: msg.metadata?.status || "pending",
        },
      })
      .eq("id", msg.id);

    await loadMessages(selectedConv.id);
    return orderId ?? null;
  }

  async function handleSendPaymentRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser || !selectedConv) return;
    const unitPrice = Number(agreedPrice);
    const qty = Number(agreedQty);
    if (unitPrice <= 0 || qty <= 0) return;

    const total = unitPrice * qty;
    const commission = computeCustomCommission(total);
    const sellerPayout = Number((total - commission).toFixed(2));

    const { data: msg, error: msgErr } = await supabase
      .from("messages")
      .insert({
        conversation_id: selectedConv.id,
        sender_id: selectedConv.seller_id,
        type: "payment_request",
        content: `Payment Request: ${qty} x NGN ${unitPrice.toLocaleString()} = NGN ${total.toLocaleString()}`,
        metadata: {
          unit_price: unitPrice,
          quantity: qty,
          total_amount: total,
          status: "pending",
        },
      })
      .select("id")
      .single();

    if (msgErr || !msg) {
      alert(`Could not send payment request: ${msgErr?.message || "Unknown error"}`);
      return;
    }

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        conversation_id: selectedConv.id,
        message_id: msg.id,
        buyer_id: selectedConv.buyer_id,
        seller_id: selectedConv.seller_id,
        agreed_unit_price: unitPrice,
        quantity: qty,
        total_amount: total,
        platform_commission: commission,
        seller_payout: sellerPayout,
        status: "pending",
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      alert(`Payment card sent, but order row failed: ${orderErr?.message || "Unknown error"}`);
    } else {
      await supabase
        .from("messages")
        .update({
          metadata: {
            order_id: order.id,
            unit_price: unitPrice,
            quantity: qty,
            total_amount: total,
            status: "pending",
          },
        })
        .eq("id", msg.id);
    }

    setAgreedPrice("");
    setAgreedQty("1");
    setShowReqModal(false);
    await loadMessages(selectedConv.id);
  }

  async function handleDeclineRequest(msg: Message) {
    if (!sessionUser || !selectedConv) return;
    const orderId = msg.metadata?.order_id;
    setActionBusy(orderId || msg.id);
    try {
      if (orderId) {
        await supabase.from("orders").update({ status: "declined" }).eq("id", orderId);
      }
      await supabase
        .from("messages")
        .update({ metadata: { ...(msg.metadata || {}), status: "declined" } })
        .eq("id", msg.id);
      await supabase.from("messages").insert({
        conversation_id: selectedConv.id,
        sender_id: sessionUser.id,
        type: "text",
        content: "Declined payment request. Let's continue bargaining.",
      });
      await loadMessages(selectedConv.id);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleAcceptAndPay(orderId: string) {
    if (
      !requireAuth(
        "Sign in with Google as a buyer before paying for your order into escrow.",
        { type: "pay_order", orderId }
      )
    ) {
      return;
    }

    setActionBusy(orderId);
    try {
      const { data, error } = await supabase.functions.invoke("init-escrow-payment", {
        body: { order_id: orderId },
      });
      if (error) throw error;
      if (data?.authorization_url) {
        window.open(data.authorization_url, "_blank", "noopener,noreferrer");
      }
    } catch (err: unknown) {
      alert(`Payment init failed: ${(err as Error).message}`);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleUpdateOrderProgress(
    msg: Message,
    stage: "packaging" | "shipping" | "intransit" | "delivered",
    note?: string
  ) {
    if (!selectedConv) return;
    const orderId = msg.metadata?.order_id || (await ensureOrderForMessage(msg));
    if (!orderId) return;

    setActionBusy(`${orderId}:${stage}`);
    try {
      const stageLabels: Record<typeof stage, string> = {
        packaging: "Packaging",
        shipping: "Shipping",
        intransit: "In Transit",
        delivered: "Delivered",
      };

      // Keep DB order status compatible with existing release logic ("shipped" while moving, "released" when released)
      const dbOrderStatus = stage === "delivered" ? "shipped" : "shipped";
      const { error: orderErr } = await supabase
        .from("orders")
        .update({ status: dbOrderStatus })
        .eq("id", orderId);

      if (orderErr) {
        // Fallback if status column has a strict check constraint
        await supabase.from("orders").update({ status: "paid_escrow" }).eq("id", orderId);
      }

      const nextMeta = {
        ...(msg.metadata || {}),
        order_id: orderId,
        status: stage === "delivered" ? "shipped" : "shipped",
        progress_stage: stage,
        progress_note: (note || "").trim(),
        progress_updated_at: new Date().toISOString(),
      };

      await supabase.from("messages").update({ metadata: nextMeta }).eq("id", msg.id);

      const cleanNote = (note || "").trim();
      await supabase.from("messages").insert({
        conversation_id: selectedConv.id,
        sender_id: selectedConv.seller_id,
        type: "text",
        content: cleanNote
          ? `Order Update — ${stageLabels[stage]}: ${cleanNote}`
          : `Order Update — Status is now: ${stageLabels[stage]}`,
      });

      await loadMessages(selectedConv.id);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleRaiseComplaint(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser || !selectedConv) return;
    if (sessionUser.id === selectedConv.seller_id) {
      alert("Only the buyer in this order can raise a complaint.");
      return;
    }

    const details = complaintDetails.trim();
    if (!details) return;

    setComplaintBusy(true);
    try {
      // Find latest payment_request message in this chat so we can link its order_id & hold escrow release
      const latestPayReq = [...messages]
        .reverse()
        .find((m) => m.type === "payment_request");
      const linkedOrderId = latestPayReq?.metadata?.order_id || null;

      let evidenceUrl: string | null = null;
      if (complaintFile) {
        const ext = (complaintFile.name.split(".").pop() || "jpg")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        const path = `${selectedConv.id}/complaints/${Date.now()}-evidence.${ext || "jpg"}`;
        const { error: upErr } = await supabase.storage
          .from("chat-media")
          .upload(path, complaintFile, {
            contentType: complaintFile.type || "image/jpeg",
            upsert: false,
          });
        if (!upErr) {
          const { data: pub } = supabase.storage.from("chat-media").getPublicUrl(path);
          evidenceUrl = pub.publicUrl;
        }
      }

      let complaintId: string | undefined;
      const { data: createdComplaint } = await supabase
        .from("order_complaints")
        .insert({
          conversation_id: selectedConv.id,
          order_id: linkedOrderId,
          buyer_id: sessionUser.id,
          seller_id: selectedConv.seller_id,
          reason: complaintReason,
          details,
          evidence_url: evidenceUrl,
          status: "open",
        })
        .select("id")
        .maybeSingle();

      complaintId = createdComplaint?.id;

      if (linkedOrderId) {
        // Attempt to mark order disputed if schema allows; ignore if check constraint restricts values
        await supabase.from("orders").update({ status: "disputed" }).eq("id", linkedOrderId);
      }

      if (latestPayReq) {
        await supabase
          .from("messages")
          .update({
            metadata: {
              ...(latestPayReq.metadata || {}),
              is_disputed: true,
            },
          })
          .eq("id", latestPayReq.id);
      }

      const complaintMeta = {
        complaint_id: complaintId,
        order_id: linkedOrderId || undefined,
        complaint_reason: complaintReason,
        complaint_details: details,
        complaint_evidence_url: evidenceUrl || undefined,
        complaint_status: "open" as const,
      };

      const summary = `Buyer Complaint Raised (${complaintReason}): ${details}`;
      const { error: msgErr } = await supabase.from("messages").insert({
        conversation_id: selectedConv.id,
        sender_id: sessionUser.id,
        type: "complaint",
        content: summary,
        metadata: complaintMeta,
      });

      if (msgErr) {
        await supabase.from("messages").insert({
          conversation_id: selectedConv.id,
          sender_id: sessionUser.id,
          type: "text",
          content: summary,
          metadata: complaintMeta,
        });
      }

      await supabase.from("admin_notifications").insert({
        category: "complaint",
        reference_id: complaintId || null,
        title: `New Buyer Complaint: ${complaintReason}`,
        body: details,
        is_read: false,
      });

      setComplaintDetails("");
      setComplaintFile(null);
      setComplaintReason("Item Not Received / Delayed");
      setShowComplaintModal(false);
      await loadMessages(selectedConv.id);
      if (isPlatformAdmin) {
        await loadAdminComplaintsAndAlerts();
      }
    } finally {
      setComplaintBusy(false);
    }
  }

  async function handleResolveComplaint(msg: Message) {
    if (!sessionUser || !selectedConv) return;
    if (sessionUser.id === selectedConv.seller_id) return;

    setActionBusy(`resolve:${msg.id}`);
    try {
      const cId = msg.metadata?.complaint_id;
      const oId = msg.metadata?.order_id;

      if (cId) {
        await supabase
          .from("order_complaints")
          .update({ status: "resolved" })
          .eq("id", cId);
      }

      if (oId) {
        await supabase.from("orders").update({ status: "paid_escrow" }).eq("id", oId);
      }

      // Clear dispute hold flag on the linked payment_request card
      const linkedPayReq = messages.find(
        (m) =>
          m.type === "payment_request" &&
          (oId ? m.metadata?.order_id === oId : Boolean(m.metadata?.is_disputed))
      );
      if (linkedPayReq) {
        await supabase
          .from("messages")
          .update({
            metadata: {
              ...(linkedPayReq.metadata || {}),
              is_disputed: false,
            },
          })
          .eq("id", linkedPayReq.id);
      }

      await supabase
        .from("messages")
        .update({
          metadata: {
            ...(msg.metadata || {}),
            complaint_status: "resolved",
          },
        })
        .eq("id", msg.id);

      await supabase.from("messages").insert({
        conversation_id: selectedConv.id,
        sender_id: sessionUser.id,
        type: "text",
        content: "Buyer marked the complaint as resolved.",
      });

      await loadMessages(selectedConv.id);
    } finally {
      setActionBusy(null);
    }
  }

  async function creditSellerBalanceForOrder(orderId: string) {
    const linkedMsg = messages.find((m) => m.metadata?.order_id === orderId);
    const fallbackAmount = Number(
      linkedMsg?.metadata?.total_amount ?? 0
    );
    const fallbackSellerId = String(
      selectedConv?.seller_id || ""
    );

    const res = await fetch("/api/orders/confirm-delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: orderId,
        fallback_amount: fallbackAmount,
        fallback_seller_id: fallbackSellerId,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || "Failed to credit seller earnings balance.");
    }
    if (sessionUser?.id && json.seller_id === sessionUser.id) {
      setProfile((prev) =>
        prev ? { ...prev, available_balance: Number(json.available_balance ?? 0) } : prev
      );
    }
  }

  async function handleWithdrawBalance(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser) return;
    setWithdrawMsg(null);
    const amt = Number(withdrawAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setWithdrawMsg("Enter a valid withdrawal amount in NGN.");
      return;
    }
    setWithdrawBusy(true);
    try {
      const res = await fetch("/api/paystack/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seller_id: sessionUser.id, amount: amt }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Withdrawal failed.");
      }
      setProfile((prev) =>
        prev ? { ...prev, available_balance: Number(json.available_balance ?? 0) } : prev
      );
      setWithdrawAmount("");
      setWithdrawMsg(
        `Withdrawal initiated (${json.status || "processing"}) • Ref: ${json.reference}`
      );
      await loadProfile(sessionUser.id);
    } catch (err: unknown) {
      setWithdrawMsg((err as Error).message || "Could not process withdrawal.");
    } finally {
      setWithdrawBusy(false);
    }
  }

  function markConfirmedLocal(keys: string[]) {
    setConfirmedKeys((prev) => {
      const next = { ...prev };
      for (const k of keys) {
        if (k) next[k] = true;
      }
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("buycom_confirmed_deliveries_v1", JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  }

  function updateScamWarning(nextWarning: string) {
    setScamWarning(nextWarning);
    setScamWarningInput(nextWarning);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("buycom_scam_warning_v1", nextWarning);
      } catch {
        // ignore storage errors
      }
    }
  }

  function saveScrollerMsgs(nextList: RoleScrollerMsg[]) {
    setScrollerMsgs(nextList);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("buycom_role_scroller_v1", JSON.stringify(nextList));
      } catch {
        // ignore storage errors
      }
    }
  }

  function handleAddScrollerMsg(e: React.FormEvent) {
    e.preventDefault();
    const clean = newScrollerText.trim();
    if (!clean) return;
    const created: RoleScrollerMsg = {
      id: `scr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      audience: newScrollerAudience,
      text: clean,
    };
    saveScrollerMsgs([created, ...scrollerMsgs]);
    setNewScrollerText("");
  }

  function handleSaveEditedScrollerMsg(id: string) {
    const clean = editingScrollerText.trim();
    if (!clean) return;
    saveScrollerMsgs(
      scrollerMsgs.map((item) => (item.id === id ? { ...item, text: clean } : item))
    );
    setEditingScrollerId(null);
    setEditingScrollerText("");
  }

  function handleRemoveScrollerMsg(id: string) {
    saveScrollerMsgs(scrollerMsgs.filter((item) => item.id !== id));
  }

  async function handleConfirmDelivery(orderId: string) {
    const ok = window.confirm(
      "Confirm that you have received this order? Once confirmed, net earnings will be credited to the seller's dashboard balance."
    );
    if (!ok) return;
    setActionBusy(orderId);
    try {
      await creditSellerBalanceForOrder(orderId);
      setConfirmedOrderIds((prev) => ({ ...prev, [orderId]: true }));

      markConfirmedLocal([orderId]);
      const { error: orderUpdateErr } = await supabase
        .from("orders")
        .update({ status: "delivered" })
        .eq("id", orderId);
      if (orderUpdateErr) {
        await supabase.from("orders").update({ status: "released" }).eq("id", orderId);
      }

      const targetMsg =
        messages.find((m) => m.metadata?.order_id === orderId) ||
        messages.find((m) => m.type === "payment_request" && confirmedKeys[m.id]);
      if (targetMsg) {
        const nextMeta: Message["metadata"] = {
          ...(targetMsg.metadata || {}),
          status: "delivered",
          progress_stage: "delivered",
        };
        await supabase
          .from("messages")
          .update({ metadata: nextMeta })
          .eq("id", targetMsg.id);
        setMessages((prev) =>
          prev.map((item) => (item.id === targetMsg.id ? { ...item, metadata: nextMeta } : item))
        );
      }

      if (selectedConv) {
        await supabase.from("messages").insert({
          conversation_id: selectedConv.id,
          sender_id: sessionUser?.id || selectedConv.buyer_id,
          type: "text",
          content:
            "Buyer confirmed delivery. Net earnings (after tiered platform commission) have been credited to the seller's dashboard balance.",
        });
        await loadMessages(selectedConv.id);
      }

      if (sessionUser?.id) await loadProfile(sessionUser.id);
      alert("Delivery confirmed! Net earnings have been credited to the seller's dashboard balance.");
    } catch (err: unknown) {
      alert(`Could not confirm delivery: ${(err as Error)?.message || "Unknown error"}`);
    } finally {
      setActionBusy(null);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const cat = inferCategory(p);
      const seller = sellerProfiles[p.seller_id];
      const isVerified = Boolean(seller?.aba_verified || seller?.verification_status === "verified");
      const matchesVerified = !verifiedOnly || isVerified;
      const matchesCat = selectedCategory === "All Categories" || cat === selectedCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchesVerified && matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery, verifiedOnly, sellerProfiles]);

  const isSellerInRoom = Boolean(sessionUser && selectedConv?.seller_id === sessionUser.id);
  const activeProductReviews = reviewProduct ? reviewsByProduct[reviewProduct.id] || [] : [];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        Loading BuyandSellers.com...
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-white text-black flex flex-col overflow-x-hidden">
      {/* Top Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-20">
        <div className="max-w-[1440px] mx-auto px-4 pt-3 pb-2.5 space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-4 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("market");
                  setSelectedCategory("All Categories");
                  setSearchQuery("");
                }}
                className="flex items-center gap-1.5 text-green-700 font-extrabold text-xl sm:text-2xl tracking-tight cursor-pointer shrink-0"
              >
                <Store className="w-6 h-6 sm:w-7 sm:h-7" />
                <span>BuyandSellers.com</span>
              </button>

              <div className="flex lg:hidden items-center gap-1.5 text-xs shrink-0">
                {sessionUser ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="p-2 rounded-full text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthPromptReason("Sign in with Google as a buyer to place orders and review products.");
                      setPendingIntent(null);
                      setShowAuthModal(true);
                    }}
                    className="px-3 py-1.5 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Sign in
                  </button>
                )}
              </div>
            </div>

            <div className="w-full lg:flex-1 lg:max-w-2xl flex items-center border-2 border-green-600 rounded-full bg-white overflow-hidden min-w-0">
              <span className="hidden sm:inline-block pl-4 pr-2.5 text-xs font-semibold text-neutral-800 border-r border-neutral-200 shrink-0">
                Products
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setActiveTab("market");
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search wholesale products, electronics, fashion..."
                className="flex-1 min-w-0 bg-white text-black placeholder:text-neutral-500 px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setActiveTab("market")}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-1.5 sm:py-2 m-0.5 rounded-full flex items-center gap-1.5 cursor-pointer transition shrink-0"
              >
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Search</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs overflow-x-auto pb-1 lg:pb-0 min-w-0">
              <div className="hidden xl:flex flex-col text-neutral-700 leading-tight shrink-0">
                <span className="text-[11px] text-neutral-500">Deliver to:</span>
                <span className="font-bold text-black">NG • NGN</span>
              </div>

              <button
                type="button"
                onClick={openContactAdminModal}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full hover:bg-neutral-100 text-black font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                <LifeBuoy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-700" />
                <span>Contact Us</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (
                    !requireAuth(
                      "Sign in with Google to view your bargain DMs and escrow orders.",
                      null
                    )
                  ) {
                    return;
                  }
                  setActiveTab("chats");
                }}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full hover:bg-neutral-100 text-black font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-800" />
                <span>Orders ({conversations.length})</span>
              </button>
              {isPlatformAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("admin_disputes");
                    loadAdminComplaintsAndAlerts();
                  }}
                  className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === "admin_disputes"
                      ? "bg-red-700 text-white"
                      : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Admin Disputes</span>
                  {(openComplaintCount > 0 || unreadAdminAlertsCount > 0) && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        activeTab === "admin_disputes"
                          ? "bg-white text-red-700"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {Math.max(openComplaintCount, unreadAdminAlertsCount)}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (sessionUser?.id) loadProfile(sessionUser.id);
                  openStartSellingFlow();
                }}
                className="px-3 py-1.5 sm:py-2 rounded-full border border-neutral-300 hover:border-green-600 hover:text-green-700 bg-white text-black font-semibold cursor-pointer transition whitespace-nowrap shrink-0"
              >
                {isRegisteredSeller ? (profile?.shop_name ? `Seller Center • ${profile.shop_name}` : "Seller Center") : "Start Selling"}
              </button>

              {sessionUser ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Only registered sellers see List Item */}
                  {isRegisteredSeller && (
                    <button
                      type="button"
                      onClick={openSellerPostModal}
                      className="flex items-center gap-1 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>List Item</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="hidden lg:inline-flex p-2 rounded-full text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthPromptReason("Sign in with Google as a buyer to place orders and review products.");
                    setPendingIntent(null);
                    setShowAuthModal(true);
                  }}
                  className="hidden lg:inline-flex px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Sign in
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-800 pt-1 border-t border-neutral-200">
            <div className="flex items-center gap-5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("market");
                  setSelectedCategory("All Categories");
                }}
                className={`font-semibold whitespace-nowrap cursor-pointer ${
                  selectedCategory === "All Categories" && activeTab === "market"
                    ? "text-green-700"
                    : "hover:text-green-700"
                }`}
              >
                All categories
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("market");
                  setVerifiedOnly((v) => !v);
                }}
                className={`whitespace-nowrap cursor-pointer ${
                  verifiedOnly ? "text-green-700 font-semibold" : "hover:text-green-700"
                }`}
              >
                {verifiedOnly ? "✓ Verified sellers only" : "Verified sellers"}
              </button>
              <button
                type="button"
                onClick={openStartSellingFlow}
                className="whitespace-nowrap hover:text-green-700 cursor-pointer"
              >
                Sell on BuyandSellers.com
              </button>
            </div>
            <div className="hidden md:block text-[11px] text-neutral-600">
              {sessionUser
                ? isRegisteredSeller
                  ? "Account Mode: Registered Seller"
                  : "Account Mode: Buyer (Browse, Order & Review)"
                : "Escrow protected • Tiered platform commission on completed orders"}
            </div>
          </div>
        </div>
      </header>
      <style>{`
        @keyframes buycomRoleTicker {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .buycom-role-ticker {
          display: flex;
          width: max-content;
          animation: buycomRoleTicker 28s linear infinite;
        }
        .buycom-role-ticker:hover {
          animation-play-state: paused;
        }
      `}</style>
      {(() => {
        const isSellerView =
          (selectedConv ? selectedConv.seller_id === sessionUser?.id : profile?.role === "seller");
        const activeRole: "buyer" | "seller" = isSellerView ? "seller" : "buyer";
        const roleItems = scrollerMsgs.filter(
          (m) => m.audience === activeRole || m.audience === "all"
        );
        const tickerLine =
          roleItems.length > 0
            ? roleItems.map((m) => m.text).join("   •   ")
            : activeRole === "seller"
            ? "Seller Notice: Keep all chats and payments inside BuyandSellers.com."
            : "Buyer Notice: Keep all chats and payments inside BuyandSellers.com escrow.";

        return (
          <div className="max-w-7xl w-full mx-auto px-4 pt-2 space-y-1.5">
            <div className="rounded-xl bg-black text-white px-3.5 py-2 flex items-center gap-3 overflow-hidden border border-slate-800 shadow-2xs">
              <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-600 text-white">
                {activeRole === "seller" ? "Sellers Scroller" : "Buyers Scroller"}
              </span>
              <div className="overflow-hidden flex-1 whitespace-nowrap text-xs font-medium">
                <div className="buycom-role-ticker">
                  <span className="pr-12">{tickerLine}</span>
                  <span className="pr-12" aria-hidden="true">
                    {tickerLine}
                  </span>
                </div>
              </div>
            </div>

            {scamWarning.trim().length > 0 && (
              <div className="rounded-xl bg-neutral-100 border border-neutral-300 text-black px-3.5 py-2 flex items-center gap-2 text-xs font-semibold shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-black shrink-0" />
                <span>{scamWarning}</span>
              </div>
            )}
          </div>
        );
      })()}

      {activeTab === "admin_disputes" && isPlatformAdmin ? (
        <div className="max-w-7xl w-full mx-auto px-4 py-6 space-y-5">
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 mb-5 space-y-5 shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
                          <div>
                            <h3 className="font-bold text-base text-black">
                              Manage Anti-Scam Warning &amp; Role Message Scroller
                            </h3>
                            <p className="text-xs text-neutral-600">
                              Edit or delete the anti-scam warning shown across the site and chat, and publish separate scroller messages for buyers and sellers.
                            </p>
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                            Admin Controls
                          </span>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                            Anti-Scam Warning Message
                          </label>
                          <textarea
                            rows={2}
                            value={scamWarningInput}
                            onChange={(e) => setScamWarningInput(e.target.value)}
                            placeholder="Make sure that all chats are done here and also ensure all payments are done in this app—if not, it's a scam."
                            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs text-black focus:outline-none focus:border-green-600"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateScamWarning(scamWarningInput.trim())}
                              className="px-3.5 py-1.5 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Save Warning
                            </button>
                            <button
                              type="button"
                              onClick={() => updateScamWarning("")}
                              className="px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                            >
                              Delete Warning
                            </button>
                            <button
                              type="button"
                              onClick={() => updateScamWarning(DEFAULT_SCAM_WARNING)}
                              className="px-3.5 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold cursor-pointer"
                            >
                              Restore Default
                            </button>
                          </div>
                        </div>

                        <div className="border-t border-neutral-200 pt-4 space-y-3">
                          <div className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                            Role Message Scroller (Different Messages for Buyers vs. Sellers)
                          </div>
                          <form onSubmit={handleAddScrollerMsg} className="flex flex-col sm:flex-row gap-2">
                            <select
                              value={newScrollerAudience}
                              onChange={(e) =>
                                setNewScrollerAudience(e.target.value as "buyer" | "seller" | "all")
                              }
                              className="rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-black bg-white"
                            >
                              <option value="buyer">Buyers Only</option>
                              <option value="seller">Sellers Only</option>
                              <option value="all">Both Buyers &amp; Sellers</option>
                            </select>
                            <input
                              type="text"
                              value={newScrollerText}
                              onChange={(e) => setNewScrollerText(e.target.value)}
                              placeholder="Type scroller message for buyers or sellers..."
                              className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-xs text-black"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 rounded-full bg-black hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0"
                            >
                              Add Scroller Message
                            </button>
                          </form>

                          <div className="space-y-2">
                            {scrollerMsgs.map((item) => {
                              const isEditing = editingScrollerId === item.id;
                              return (
                                <div
                                  key={item.id}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <span
                                      className={`shrink-0 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                        item.audience === "seller"
                                          ? "bg-blue-100 text-green-900"
                                          : item.audience === "buyer"
                                          ? "bg-emerald-100 text-emerald-800"
                                          : "bg-neutral-200 text-black"
                                      }`}
                                    >
                                      {item.audience}
                                    </span>
                                    {isEditing ? (
                                      <input
                                        type="text"
                                        value={editingScrollerText}
                                        onChange={(e) => setEditingScrollerText(e.target.value)}
                                        className="flex-1 rounded-lg border border-neutral-300 px-2.5 py-1 text-xs bg-white text-black"
                                      />
                                    ) : (
                                      <span className="text-black break-words">{item.text}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {isEditing ? (
                                      <button
                                        type="button"
                                        onClick={() => handleSaveEditedScrollerMsg(item.id)}
                                        className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                                      >
                                        Save
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingScrollerId(item.id);
                                          setEditingScrollerText(item.text);
                                        }}
                                        className="px-2.5 py-1 rounded-full bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 text-[11px] font-semibold cursor-pointer"
                                      >
                                        Edit
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveScrollerMsg(item.id)}
                                      className="px-2.5 py-1 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

          <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-black">
                  Seller Verification &amp; Seller Removal
                </h3>
                <p className="text-xs text-neutral-600">
                  Verify sellers so buyers see their verified badge, or delete a seller and their listings.
                </p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-neutral-100 text-black">
                {
                  Object.values(sellerProfiles).filter(
                    (s) => s.role === "seller" || Boolean(s.recipient_code) || Boolean(s.shop_name)
                  ).length
                }{" "}
                Sellers
              </span>
            </div>

            {(() => {
              const sellerList = Object.values(sellerProfiles).filter(
                (s) => s.role === "seller" || Boolean(s.recipient_code) || Boolean(s.shop_name)
              );
              if (sellerList.length === 0) {
                return (
                  <p className="text-xs text-neutral-600 py-2">
                    No registered sellers found in profiles yet.
                  </p>
                );
              }
              return (
                <div className="divide-y divide-slate-100">
                  {sellerList.map((seller) => {
                    const isVer = Boolean(
                      seller.aba_verified || seller.verification_status === "verified"
                    );
                    const sellerProdCount = products.filter(
                      (p) => p.seller_id === seller.id
                    ).length;
                    const busyVerify = actionBusy === `verify-seller:${seller.id}`;
                    const busyDelete = actionBusy === `delete-seller:${seller.id}`;

                    return (
                      <div
                        key={seller.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-black">
                              {seller.shop_name || seller.full_name || seller.id.slice(0, 8)}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                isVer
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : "bg-neutral-100 text-black border-neutral-300"
                              }`}
                            >
                              {isVer ? "Verified Seller" : seller.verification_status || "Unverified"}
                            </span>
                            {isVer && seller.confirmed_by_admin && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-900 border border-green-200">
                                Confirmed by {seller.confirmed_by_admin}
                              </span>
                            )}
                            <span className="text-[11px] text-neutral-600">
                              • {sellerProdCount} {sellerProdCount === 1 ? "listing" : "listings"}
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-600 truncate">
                            {seller.full_name ? `${seller.full_name} • ` : ""}
                            {[seller.seller_state, seller.aba_lga, seller.aba_market_or_street]
                              .filter(Boolean)
                              .join(" • ") || `ID: ${seller.id}`}
                          </div>

                          {inspectingSellerId === seller.id && (
                            <div className="mt-2.5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5 text-xs text-black">
                              <div className="flex items-center justify-between gap-2 border-b border-neutral-200 pb-1.5">
                                <span className="font-extrabold text-black">
                                  Submitted Seller Details — Review Before Confirming
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setInspectingSellerId(null)}
                                  className="text-[11px] font-semibold text-neutral-600 hover:text-black cursor-pointer"
                                >
                                  Close
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
                                <div><span className="font-semibold text-neutral-600">Full Name:</span> {seller.full_name || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">Shop Name:</span> {seller.shop_name || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">Phone:</span> {seller.phone_number || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">NIN:</span> {seller.nin || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">State / LGA:</span> {[seller.seller_state, seller.aba_lga].filter(Boolean).join(" / ") || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">Market / Shop No.:</span> {[seller.aba_market_or_street, seller.aba_shop_number].filter(Boolean).join(" • ") || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">Personal Address:</span> {seller.personal_address || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">CAC / Permit Ref:</span> {[seller.cac_business_name, seller.permit_or_cac_ref].filter(Boolean).join(" • ") || "—"}</div>
                                <div><span className="font-semibold text-neutral-600">Bank Account:</span> {[seller.bank_account_name, seller.account_number].filter(Boolean).join(" • ") || "—"}</div>
                                <div>
                                  <span className="font-semibold text-neutral-600">Confirmed By Admin:</span>{" "}
                                  {seller.confirmed_by_admin || "Not yet confirmed"}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 pt-1">
                                {seller.shop_proof_url && (
                                  <a
                                    href={seller.shop_proof_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-semibold text-green-700 underline"
                                  >
                                    View Shop Proof
                                  </a>
                                )}
                                {seller.cac_cert_url && (
                                  <a
                                    href={seller.cac_cert_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-semibold text-green-700 underline"
                                  >
                                    View CAC Certificate
                                  </a>
                                )}
                                {seller.face_snapshot_url && (
                                  <div className="inline-flex items-center gap-2">
                                    <img
                                      src={seller.face_snapshot_url}
                                      alt={`${seller.full_name || "Seller"} face scan`}
                                      className="h-9 w-9 rounded-lg object-cover border border-emerald-300"
                                    />
                                    <a
                                      href={seller.face_snapshot_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[11px] font-semibold text-emerald-700 underline"
                                    >
                                      View Face Scan
                                    </a>
                                  </div>
                                )}
                              </div>
                              {!isVer && (
                                <div className="pt-1 flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={busyVerify}
                                    onClick={() => handleAdminToggleVerifySeller(seller, true)}
                                    className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition"
                                  >
                                    {busyVerify ? "Confirming..." : "Confirm & Verify Seller"}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setInspectingSellerId((prev) =>
                                prev === seller.id ? null : seller.id
                              )
                            }
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-neutral-100 text-black border border-neutral-300 text-xs font-semibold cursor-pointer transition"
                          >
                            {inspectingSellerId === seller.id ? "Hide Details" : "Inspect Details"}
                          </button>
                          <button
                            type="button"
                            disabled={busyVerify || busyDelete}
                            onClick={() => {
                              if (!isVer && inspectingSellerId !== seller.id) {
                                setInspectingSellerId(seller.id);
                                return;
                              }
                              handleAdminToggleVerifySeller(seller);
                            }}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                              isVer
                                ? "bg-neutral-100 hover:bg-neutral-200 text-black border border-neutral-300"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                            }`}
                          >
                            {busyVerify
                              ? "Saving..."
                              : isVer
                              ? "Unverify Seller"
                              : inspectingSellerId === seller.id
                              ? "Confirm & Verify"
                              : "Review & Verify"}
                          </button>
                          <button
                            type="button"
                            disabled={busyVerify || busyDelete}
                            onClick={() => handleAdminDeleteSeller(seller)}
                            className="px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer transition"
                          >
                            {busyDelete ? "Deleting..." : "Delete Seller"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-black">
                  Direct Message Sellers &amp; Buyers
                </h3>
                <p className="text-xs text-neutral-600">
                  Send a direct message to any seller or a personal message to any buyer and open the conversation in chat.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDmTargetRole("seller");
                    setDmStatusMsg(null);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                    dmTargetRole === "seller"
                      ? "bg-green-600 text-white"
                      : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                  }`}
                >
                  Message Seller Directly
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDmTargetRole("buyer");
                    setDmStatusMsg(null);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                    dmTargetRole === "buyer"
                      ? "bg-black text-white"
                      : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                  }`}
                >
                  Message Buyer Personally
                </button>
              </div>
            </div>

            {(() => {
              const allProfiles = Object.values(sellerProfiles);
              const sellerOptions = allProfiles.filter(
                (p) => p.role === "seller" || Boolean(p.recipient_code) || Boolean(p.shop_name)
              );
              const buyerIdSet = new Set<string>();
              for (const p of allProfiles) {
                if (p.role === "buyer" || (!p.role && !p.shop_name && !p.recipient_code)) {
                  buyerIdSet.add(p.id);
                }
              }
              for (const c of conversations) {
                if (c.buyer_id) buyerIdSet.add(c.buyer_id);
              }
              for (const comp of adminComplaints) {
                if (comp.buyer_id) buyerIdSet.add(comp.buyer_id);
              }
              if (sessionUser?.id) {
                buyerIdSet.delete(sessionUser.id);
              }
              const buyerOptions = Array.from(buyerIdSet).map((id) => ({
                id,
                label:
                  sellerProfiles[id]?.full_name ||
                  sellerProfiles[id]?.shop_name ||
                  `Buyer (${id.slice(0, 8)})`,
              }));

              return (
                <form onSubmit={handleAdminSendDirectMessage} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {dmTargetRole === "seller" ? (
                      <select
                        value={dmRecipientId}
                        onChange={(e) => setDmRecipientId(e.target.value)}
                        className="rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-black bg-white"
                      >
                        <option value="">Select a seller...</option>
                        {sellerOptions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.shop_name || s.full_name || s.id.slice(0, 8)}
                            {s.aba_market_or_street ? ` (${s.aba_market_or_street})` : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <>
                        <select
                          value={dmRecipientId}
                          onChange={(e) => setDmRecipientId(e.target.value)}
                          className="rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-black bg-white"
                        >
                          <option value="">Select a buyer...</option>
                          {buyerOptions.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.label} — {b.id.slice(0, 8)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={dmManualBuyerId}
                          onChange={(e) => setDmManualBuyerId(e.target.value)}
                          placeholder="Or paste Buyer User ID directly"
                          className="rounded-xl border border-neutral-300 px-3 py-2 text-xs text-black"
                        />
                      </>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={dmText}
                      onChange={(e) => setDmText(e.target.value)}
                      placeholder={
                        dmTargetRole === "seller"
                          ? "Write a direct message to this seller..."
                          : "Write a personal message to this buyer..."
                      }
                      className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-xs text-black"
                    />
                    <button
                      type="submit"
                      disabled={actionBusy === "admin-dm"}
                      className="px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer shrink-0 transition"
                    >
                      {actionBusy === "admin-dm"
                        ? "Sending..."
                        : dmTargetRole === "seller"
                        ? "Send to Seller"
                        : "Send to Buyer"}
                    </button>
                  </div>

                  {dmStatusMsg && (
                    <p className="text-xs font-semibold text-neutral-800">{dmStatusMsg}</p>
                  )}
                </form>
              );
            })()}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs">
            <div>
              <h2 className="text-lg font-extrabold text-black flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>Admin Buyer Complaints &amp; Alerts</span>
              </h2>
              <p className="text-xs text-neutral-700">
                Real-time buyer disputes across orders. Resolving a complaint lifts the escrow dispute hold on the linked order.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unreadAdminAlertsCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAdminAlertsRead}
                  className="px-3.5 py-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-black text-xs font-semibold cursor-pointer"
                >
                  Mark {unreadAdminAlertsCount} Alert{unreadAdminAlertsCount === 1 ? "" : "s"} Read
                </button>
              )}
              <button
                type="button"
                onClick={loadAdminComplaintsAndAlerts}
                className="px-3.5 py-2 rounded-lg bg-black hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Refresh Queue
              </button>
            </div>
          </div>

          {adminNotifications.some((n) => !n.is_read) && (
            <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-black">
                Unread Admin Notifications ({unreadAdminAlertsCount})
              </div>
              <div className="space-y-1.5">
                {adminNotifications
                  .filter((n) => !n.is_read)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="bg-white border border-neutral-300/80 rounded-xl px-3.5 py-2 text-xs flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-black">{n.title}</span>
                        <span className="text-neutral-700"> — {n.body}</span>
                      </div>
                      <span className="text-[10px] text-neutral-500 shrink-0">
                        {new Date(n.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {loadingAdminQueue ? (
            <div className="bg-white border border-neutral-200 rounded-2xl p-8 text-center text-sm text-neutral-600">
              Loading buyer complaints...
            </div>
          ) : adminComplaints.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-2xl p-8 text-center text-sm text-neutral-600">
              No buyer complaints have been raised yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adminComplaints.map((c) => {
                const buyerName = sellerProfiles[c.buyer_id]?.full_name || c.buyer_id.slice(0, 8);
                const sellerName = sellerProfiles[c.seller_id]?.full_name || c.seller_id.slice(0, 8);
                const isResolved = c.status === "resolved";
                return (
                  <div
                    key={c.id}
                    className={`bg-white border rounded-2xl p-4 space-y-3 shadow-xs ${
                      isResolved ? "border-neutral-200" : "border-red-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-red-700 uppercase tracking-wide">
                          {c.reason}
                        </div>
                        <div className="text-[11px] text-neutral-600 mt-0.5">
                          Buyer: <strong>{buyerName}</strong> • Seller: <strong>{sellerName}</strong>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          isResolved
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>

                    <p className="text-xs text-black bg-neutral-50 border border-neutral-200/80 rounded-xl p-3 leading-relaxed">
                      {c.details}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
                      <span>{new Date(c.created_at).toLocaleString()}</span>
                      {c.evidence_url && (
                        <a
                          href={c.evidence_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-red-700 underline"
                        >
                          View Proof →
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenComplaintChat(c)}
                        className="flex-1 py-2 px-3 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-black text-xs font-bold cursor-pointer"
                      >
                        Open Chat Room
                      </button>
                      {isResolved ? (
                        <button
                          type="button"
                          disabled={actionBusy === `admin_comp:${c.id}`}
                          onClick={() => handleAdminToggleComplaintStatus(c, "open")}
                          className="flex-1 py-2 px-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                        >
                          Reopen Dispute
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={actionBusy === `admin_comp:${c.id}`}
                          onClick={() => handleAdminToggleComplaintStatus(c, "resolved")}
                          className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {actionBusy === `admin_comp:${c.id}` ? "Saving..." : "Mark Resolved"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* Sellers vs Buyers Contact Us Messages */}
          {(() => {
            const sellerSupport = adminSupportMessages.filter((m) => m.sender_role === "seller");
            const buyerSupport = adminSupportMessages.filter((m) => m.sender_role !== "seller");

            return (
              <div className="space-y-4">
                <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs">
                  <h3 className="text-base font-extrabold text-black">
                    Contact Us Messages — Arranged by Sellers &amp; Buyers
                  </h3>
                  <p className="text-xs text-neutral-700 mt-0.5">
                    Every message requires user login and is automatically grouped into <strong>Sellers</strong> or <strong>Buyers</strong> so you know which side reached out.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* SELLERS SECTION */}
                  <div className="bg-white border-2 border-green-200 rounded-2xl p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between border-b border-green-200 pb-2.5">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                          Sellers Section
                        </span>
                        <h4 className="text-sm font-bold text-black mt-1">
                          Messages from Sellers ({sellerSupport.length})
                        </h4>
                      </div>
                    </div>

                    {sellerSupport.length === 0 ? (
                      <div className="text-xs text-neutral-600 py-6 text-center bg-neutral-50 rounded-xl border border-neutral-200">
                        No messages from sellers yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {sellerSupport.map((item) => {
                          const resolved = item.status === "resolved";
                          return (
                            <div
                              key={item.id}
                              className="border border-neutral-200 rounded-xl p-3 space-y-2 bg-neutral-50/50"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold text-black">
                                    {item.subject}
                                  </div>
                                  <div className="text-[11px] text-neutral-600">
                                    Seller: <strong>{item.sender_name || item.sender_id.slice(0, 8)}</strong>
                                    {item.sender_email ? ` (${item.sender_email})` : ""}
                                  </div>
                                </div>
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                    resolved
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                      : "bg-neutral-100 text-black border-neutral-300"
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-800 whitespace-pre-wrap">{item.message}</p>
                              <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-500">
                                <span>{new Date(item.created_at).toLocaleString()}</span>
                                <button
                                  type="button"
                                  disabled={actionBusy === `support:${item.id}`}
                                  onClick={() =>
                                    handleToggleSupportStatus(item, resolved ? "open" : "resolved")
                                  }
                                  className="px-2.5 py-1 rounded-md bg-black hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  {resolved ? "Reopen" : "Mark Resolved"}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* BUYERS SECTION */}
                  <div className="bg-white border-2 border-green-200 rounded-2xl p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between border-b border-blue-100 pb-2.5">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                          Buyers Section
                        </span>
                        <h4 className="text-sm font-bold text-black mt-1">
                          Messages from Buyers ({buyerSupport.length})
                        </h4>
                      </div>
                    </div>

                    {buyerSupport.length === 0 ? (
                      <div className="text-xs text-neutral-600 py-6 text-center bg-neutral-50 rounded-xl border border-neutral-200">
                        No messages from buyers yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {buyerSupport.map((item) => {
                          const resolved = item.status === "resolved";
                          return (
                            <div
                              key={item.id}
                              className="border border-neutral-200 rounded-xl p-3 space-y-2 bg-neutral-50/50"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold text-black">
                                    {item.subject}
                                  </div>
                                  <div className="text-[11px] text-neutral-600">
                                    Buyer: <strong>{item.sender_name || item.sender_id.slice(0, 8)}</strong>
                                    {item.sender_email ? ` (${item.sender_email})` : ""}
                                  </div>
                                </div>
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                    resolved
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                      : "bg-neutral-100 text-black border-neutral-300"
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-800 whitespace-pre-wrap">{item.message}</p>
                              <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-500">
                                <span>{new Date(item.created_at).toLocaleString()}</span>
                                <button
                                  type="button"
                                  disabled={actionBusy === `support:${item.id}`}
                                  onClick={() =>
                                    handleToggleSupportStatus(item, resolved ? "open" : "resolved")
                                  }
                                  className="px-2.5 py-1 rounded-md bg-black hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  {resolved ? "Reopen" : "Mark Resolved"}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      ) : activeTab === "market" ? (
        <main className="max-w-[1440px] w-full mx-auto px-4 py-5 space-y-6">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-lg font-bold text-black">Welcome to BuyandSellers.com</h1>
              <div className="flex items-center gap-4 text-xs text-neutral-700">
                <button
                  type="button"
                  onClick={openStartSellingFlow}
                  className="hover:text-green-700 font-medium cursor-pointer"
                >
                  Become a Verified Seller
                </button>
                <span>|</span>
                <span>Buyer Reviews &amp; Direct DM Bargaining</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-neutral-200/80 shadow-xs">
                <div className="text-sm font-bold text-black mb-3">Categories for you</div>
                <ul className="space-y-1.5">
                  {CATEGORY_LIST.map((cat) => {
                    const Icon = cat.icon;
                    const active = selectedCategory === cat.name;
                    return (
                      <li key={cat.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(cat.name)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                            active
                              ? "bg-green-50 text-green-700 font-semibold"
                              : "text-neutral-800 hover:bg-neutral-50"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Icon className="w-4 h-4 shrink-0 text-neutral-600" />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCategory("Consumer Electronics")}
                className="bg-white rounded-xl p-4 border border-neutral-200/80 shadow-xs text-left flex flex-col justify-between hover:border-green-600 transition cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold text-black">Frequently searched</div>
                  <div className="text-xs text-neutral-600 mt-0.5">Consumer Electronics</div>
                </div>
                <div className="my-3 h-40 rounded-lg bg-neutral-50 overflow-hidden flex items-center justify-center">
                  <img
                    src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80"
                    alt="Consumer Electronics"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-xs font-semibold text-green-700">Browse electronics →</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedCategory("Apparel & Accessories")}
                className="bg-white rounded-xl p-4 border border-neutral-200/80 shadow-xs text-left flex flex-col justify-between hover:border-green-600 transition cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold text-black">Frequently searched</div>
                  <div className="text-xs text-neutral-600 mt-0.5">Apparel &amp; Accessories</div>
                </div>
                <div className="my-3 h-40 rounded-lg bg-neutral-50 overflow-hidden flex items-center justify-center">
                  <img
                    src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80"
                    alt="Apparel & Accessories"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-xs font-semibold text-green-700">Browse fashion →</span>
              </button>

              <div className="rounded-xl p-5 bg-gradient-to-br from-green-700 to-black text-white flex flex-col justify-between shadow-xs">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Hot selling products</span>
                  </div>
                  <h2 className="text-xl font-extrabold leading-snug">
                    Wholesale deals with escrow safety
                  </h2>
                  <p className="text-xs text-green-50">
                    Read buyer reviews, bargain directly with verified Nigerian sellers, or open your own seller store.
                  </p>
                </div>

                <div className="pt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={openStartSellingFlow}
                    className="w-full py-2 px-4 rounded-full bg-white text-black hover:bg-green-50 font-bold text-xs cursor-pointer transition"
                  >
                    {isRegisteredSeller ? "Open Seller Center" : "Start Selling Now"}
                  </button>
                  {!sessionUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthPromptReason("Sign in with Google as a buyer to place orders and leave reviews.");
                        setPendingIntent(null);
                        setShowAuthModal(true);
                      }}
                      className="w-full py-2 px-4 rounded-full bg-black/25 hover:bg-black/35 text-white font-semibold text-xs cursor-pointer transition"
                    >
                      Sign In as Buyer
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Product Feed Grid */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-black">
                  {selectedCategory === "All Categories"
                    ? "Recommended Wholesale Listings"
                    : selectedCategory}
                </h2>
                <span className="text-xs text-neutral-600">
                  ({filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"})
                </span>
              </div>
              {selectedCategory !== "All Categories" && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All Categories")}
                  className="text-xs font-semibold text-green-700 hover:underline cursor-pointer"
                >
                  Reset category filter
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center space-y-3">
                <div className="font-semibold text-black">
                  No registered seller products found in this view.
                </div>
                <p className="text-xs text-neutral-600">
                  Click <strong>Start Selling</strong> to list your wholesale inventory on BuyandSellers.com.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {filteredProducts.map((p, idx) => {
                  const cat = inferCategory(p);
                  const seller = sellerProfiles[p.seller_id];
                  const isAbaVerified = Boolean(
                    seller?.aba_verified || seller?.verification_status === "verified"
                  );
                  const abaLocText = [seller?.seller_state, seller?.aba_lga, seller?.aba_market_or_street, seller?.aba_shop_number]
                    .filter(Boolean)
                    .join(" • ");
                  const prodReviews = reviewsByProduct[p.id] || [];
                  const avgRating =
                    prodReviews.length > 0
                      ? (
                          prodReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) /
                          prodReviews.length
                        ).toFixed(1)
                      : null;

                  const hasCustomImg = Boolean(p.image_url && p.image_url.trim().length > 0);
                  const imgSrc = hasCustomImg
                    ? p.image_url!.trim()
                    : getFallbackProductImage(cat, idx);
                  const formerPriceVal = getEffectiveFormerPrice(p);
                  const currentPriceLabel =
                    p.max_price && Number(p.max_price) > Number(p.base_price)
                      ? `₦${Number(p.base_price).toLocaleString()}-${Number(
                          p.max_price
                        ).toLocaleString()}`
                      : `₦${Number(p.base_price).toLocaleString()}`;
                  const discountPct =
                    formerPriceVal && formerPriceVal > Number(p.base_price)
                      ? Math.round(
                          ((formerPriceVal - Number(p.base_price)) / formerPriceVal) * 100
                        )
                      : null;

                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-xl border border-neutral-200/90 hover:border-green-600 hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative aspect-square bg-neutral-100 overflow-hidden">
                          <img
                            src={imgSrc}
                            alt={p.title}
                            className="w-full h-full object-contain p-2 transition duration-200"
                          />
                          <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-black/65 text-white">
                            {cat}
                          </span>
                        </div>

                        <div className="p-3 space-y-1.5">
                          <h3
                            title={p.title}
                            className="text-xs text-black leading-snug line-clamp-2 min-h-[2.1rem] group-hover:text-green-700"
                          >
                            {p.title}
                          </h3>

                          <div className="space-y-0.5">
                            <div className="text-base font-extrabold text-slate-950 tracking-tight">
                              {currentPriceLabel}
                            </div>
                            {formerPriceVal && (
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <span className="line-through text-neutral-500">
                                  ₦{Number(formerPriceVal).toLocaleString()}
                                </span>
                                {discountPct !== null && discountPct > 0 && (
                                  <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                                    -{discountPct}%
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-neutral-700">
                            <span>
                              MOQ: {p.moq} {p.moq === 1 ? "pc" : "pcs"}
                            </span>
                            <button
                              type="button"
                              onClick={() => setReviewProduct(p)}
                              className="inline-flex items-center gap-1 text-green-700 hover:underline font-semibold cursor-pointer"
                            >
                              <Star className="w-3 h-3 fill-green-600 text-green-700" />
                              <span>
                                {avgRating ? `${avgRating} (${prodReviews.length})` : "Review"}
                              </span>
                            </button>
                          </div>

                          <div className="space-y-0.5 pt-0.5">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {isAbaVerified ? (
                                <span className="inline-flex items-center gap-0.5 font-bold text-green-700">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Shop Verified
                                </span>
                              ) : seller?.verification_status === "pending_review" ? (
                                <span className="font-semibold text-black">Pending</span>
                              ) : (
                                <span className="font-medium text-neutral-600">Unverified</span>
                              )}
                              <span className="text-neutral-500">•</span>
                              <span className="text-neutral-600 truncate">
                                {seller?.shop_name || "Shop"}
                              </span>
                            </div>
                            {abaLocText && (
                              <div className="text-[10px] text-neutral-500 truncate">
                                {abaLocText}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-3 pb-3 space-y-1.5">
                        {sessionUser?.id === p.seller_id ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              className="py-1.5 px-2 rounded-full bg-green-50 hover:bg-green-600 text-green-700 hover:text-white border border-green-200 hover:border-green-600 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionBusy === `delete:${p.id}`}
                              onClick={() => handleDeleteProduct(p)}
                              className="py-1.5 px-2 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 hover:border-red-600 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>
                                {actionBusy === `delete:${p.id}` ? "Deleting..." : "Delete"}
                              </span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startBargainChat(p)}
                            className="w-full py-1.5 px-2.5 rounded-full bg-green-50 hover:bg-green-600 text-green-700 hover:text-white border border-green-200 hover:border-green-600 text-[11px] font-bold transition cursor-pointer"
                          >
                            {sessionUser ? "Chat & Order" : "Sign In to Order"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setViewedProduct(p);
                            setViewedImgIdx(0);
                          }}
                          className="w-full py-1 px-2 rounded-full bg-green-50 hover:bg-green-100 text-green-800 border border-green-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <span>More Info</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewProduct(p)}
                          className="w-full py-1 px-2 rounded-full bg-neutral-50 hover:bg-neutral-100 text-neutral-800 border border-neutral-200 text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Comments &amp; Reviews ({prodReviews.length})</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      ) : (
        <main className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-3 border-x border-neutral-200 bg-white">
          <div className="border-r border-neutral-200 p-4 space-y-2">
            <h2 className="font-semibold text-sm text-neutral-600 uppercase tracking-wider mb-3">
              Active Orders &amp; Bargain Chats
            </h2>
            {conversations.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No conversations yet. Pick any product on the Marketplace to bargain and order.
              </p>
            ) : (
              conversations.map((c) => {
                const active = selectedConv?.id === c.id;
                const roleLabel = c.seller_id === sessionUser?.id ? "Seller" : "Buyer";
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedConv(c)}
                    className={`w-full text-left p-3 rounded-lg border transition cursor-pointer ${
                      active
                        ? "bg-green-50 border-green-300 text-black"
                        : "bg-white border-neutral-200 text-black hover:bg-neutral-50"
                    }`}
                  >
                    <div className="font-medium text-sm text-black">
                      {c.products?.title || "Product Inquiry"}
                    </div>
                    <div className="text-xs text-neutral-600 mt-0.5">Your role: {roleLabel}</div>
                  </button>
                );
              })
            )}
          </div>

          <div className="md:col-span-2 flex flex-col h-[calc(100vh-105px)]">
            {!selectedConv ? (
              <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm p-6 text-center">
                Select a conversation on the left to negotiate price, place an order, or pay via escrow.
              </div>
            ) : (
              <>
                <div className="border-b border-neutral-200 px-4 py-3 flex items-center justify-between bg-neutral-50">
                  <div>
                    <div className="font-semibold text-black">
                      {selectedConv.products?.title || "Bargain Room"}
                    </div>
                    {scamWarning.trim().length > 0 && (
                      <div className="mt-1 text-[11px] font-semibold text-black bg-neutral-100 border border-neutral-300 rounded-lg px-2.5 py-1">
                        {scamWarning}
                      </div>
                    )}
                    <div className="text-xs text-neutral-600">
                      {isSellerInRoom ? "You are the Seller" : "You are the Buyer"}
                    </div>
                  </div>
                  {isSellerInRoom ? (
                    <button
                      type="button"
                      onClick={() => setShowReqModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Send Payment Request</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowComplaintModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer transition"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Raise a Complaint</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m) => {
                    if (m.type === "payment_request") {
                      const meta = m.metadata || {};
                      const orderId = meta.order_id || "";
                      const rawStatus = meta.status || "pending";
                      const isOrderConfirmed =
                        Boolean(orderId && confirmedOrderIds[orderId]) ||
                        meta.progress_stage === "delivered" ||
                        ["delivered", "delivered_pending_payout", "released"].includes(rawStatus);
                      const status = isOrderConfirmed ? "delivered" : rawStatus;
                      const totalAmt = Number(meta.total_amount || 0);
                      const unitAmt = Number(meta.unit_price || 0);
                      const qtyAmt = Number(meta.quantity || 1);
                      const estFee = computeCustomCommission(totalAmt);
                      const canBuyerRespond =
                        Boolean(sessionUser) &&
                        sessionUser!.id !== selectedConv.seller_id &&
                        status === "pending";

                      return (
                        <div
                          key={m.id}
                          className="max-w-md mx-auto bg-white border-2 border-green-600/40 rounded-xl p-4 space-y-3 shadow-xs"
                        >
                          <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-green-700">
                              Escrow Payment Offer
                            </span>
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-green-50 border border-green-200 text-black font-bold uppercase">
                              {status}
                            </span>
                          </div>

                          <div className="text-xs text-neutral-800 space-y-1">
                            <div>
                              Agreed Quantity: <strong>{qtyAmt}</strong> units @{" "}
                              <strong>₦{unitAmt.toLocaleString()}</strong> / unit
                            </div>
                            <div className="text-base font-extrabold text-slate-950 pt-1">
                              Total Order: ₦{totalAmt.toLocaleString()}
                            </div>
                            <div className="text-[11px] text-neutral-600">
                              Held in BuyandSellers.com escrow until delivery confirmed • Tiered commission (₦{estFee.toLocaleString()}) deducted automatically on release
                            </div>
                          </div>

                          {(() => {
                            const isPaidOrBeyond =
                              status === "paid_escrow" ||
                              status === "shipped" ||
                              status === "released" || status === "delivered" || status === "delivered_pending_payout";
                            const currentStage =
                              meta.progress_stage ||
                              (["released", "delivered", "delivered_pending_payout"].includes(status)
                                ? "delivered"
                                : status === "shipped"
                                ? "shipping"
                                : null);

                            const stageSteps: Array<{
                              key: "packaging" | "shipping" | "intransit" | "delivered";
                              label: string;
                            }> = [
                              { key: "packaging", label: "Packaging" },
                              { key: "shipping", label: "Shipping" },
                              { key: "intransit", label: "In Transit" },
                              { key: "delivered", label: "Delivered" },
                            ];

                            const activeIdx = currentStage
                              ? stageSteps.findIndex((s) => s.key === currentStage)
                              : -1;

                            return (
                              <>
                                {isPaidOrBeyond && (
                                  <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3 space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-800">
                                        Order Fulfillment Progress
                                      </span>
                                      <span className="text-[11px] font-bold text-green-700">
                                        {currentStage
                                          ? stageSteps[Math.max(activeIdx, 0)].label
                                          : "Paid in Escrow"}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-4 gap-1.5">
                                      {stageSteps.map((st, idx) => {
                                        const reached = activeIdx >= idx;
                                        return (
                                          <div
                                            key={st.key}
                                            className={`text-center py-1 px-1 rounded-md text-[10px] font-bold border ${
                                              reached
                                                ? "bg-green-50 border-green-600 text-green-700"
                                                : "bg-white border-neutral-200 text-neutral-500"
                                            }`}
                                          >
                                            {st.label}
                                          </div>
                                        );
                                      })}
                                    </div>

                                    {meta.progress_note && (
                                      <div className="text-[11px] text-neutral-800 bg-white border border-neutral-200/80 rounded-lg px-2.5 py-1.5">
                                        <strong>Update Note:</strong> {meta.progress_note}
                                      </div>
                                    )}

                                    {status === "paid_escrow" && !currentStage && (
                                      <div className="text-[11px] font-medium text-black bg-neutral-100 border border-neutral-300 px-2.5 py-1.5 rounded-lg">
                                        Payment received in escrow. Waiting for seller to post order progress.
                                      </div>
                                    )}
                                  </div>
                                )}

                                {status === "released" && (
                                  <div className="text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                                    Completed: Platform commission taken automatically &amp; payout released to seller.
                                  </div>
                                )}

                                {status === "declined" && (
                                  <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                                    Payment request declined.
                                  </div>
                                )}

                                {canBuyerRespond && (
                                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                                    <button
                                      type="button"
                                      disabled={actionBusy === (orderId || m.id)}
                                      onClick={() => handleDeclineRequest(m)}
                                      className="py-2.5 px-3 rounded-full bg-white hover:bg-red-50 text-red-700 border border-red-300 text-xs font-bold cursor-pointer transition"
                                    >
                                      Decline
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionBusy === (orderId || m.id)}
                                      onClick={async () => {
                                        const resolvedOrderId =
                                          orderId || (await ensureOrderForMessage(m));
                                        if (!resolvedOrderId) return;
                                        handleAcceptAndPay(resolvedOrderId);
                                      }}
                                      className="py-2.5 px-3 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer transition shadow-xs"
                                    >
                                      {actionBusy === (orderId || m.id)
                                        ? "Opening Paystack..."
                                        : "Accept & Pay"}
                                    </button>
                                  </div>
                                )}

                                {isSellerInRoom &&
                                  ((status === "paid_escrow" || status === "shipped") && currentStage !== "delivered") && (
                                    <div className="rounded-xl border border-green-200 bg-green-50/40 p-3 space-y-2">
                                      <div className="flex items-center gap-1.5 text-xs font-bold text-black">
                                        <Truck className="w-3.5 h-3.5 text-green-700" />
                                        <span>Post Order Progress to Buyer</span>
                                      </div>
                                      <input
                                        type="text"
                                        id={`progress-note-${m.id}`}
                                        defaultValue={meta.progress_note || ""}
                                        placeholder="Optional note (e.g. packed in box, dispatched via GIGL)..."
                                        className={inputCls}
                                      />
                                      <div className="grid grid-cols-2 gap-1.5">
                                        {stageSteps.map((st) => {
                                          const busyKey = `${orderId || m.id}:${st.key}`;
                                          const isCurrent = currentStage === st.key;
                                          return (
                                            <button
                                              key={st.key}
                                              type="button"
                                              disabled={actionBusy === busyKey}
                                              onClick={() => {
                                                const inputEl = document.getElementById(
                                                  `progress-note-${m.id}`
                                                ) as HTMLInputElement | null;
                                                handleUpdateOrderProgress(
                                                  m,
                                                  st.key,
                                                  inputEl?.value || ""
                                                );
                                              }}
                                              className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                                                isCurrent
                                                  ? "bg-green-600 text-white border-green-600"
                                                  : "bg-white hover:bg-green-50 text-black border-neutral-300"
                                              }`}
                                            >
                                              {actionBusy === busyKey ? "Posting..." : st.label}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}

                                {!isSellerInRoom &&
                                  ((status === "paid_escrow" || status === "shipped") && currentStage !== "delivered") && (
                                    <div className="space-y-1.5 pt-1">
                                      {meta.is_disputed && (
                                        <div className="text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                                          Escrow payout is paused while your complaint is open. Resolve the complaint first before releasing funds.
                                        </div>
                                      )}
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setShowComplaintModal(true)}
                                          className="py-2.5 px-3 rounded-full bg-white hover:bg-red-50 text-red-700 border border-red-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                                        >
                                          <AlertTriangle className="w-3.5 h-3.5" />
                                          <span>Raise a Complaint</span>
                                        </button>
                                        <button
                                          type="button"
                                          disabled={
                                            actionBusy === orderId ||
                                            actionBusy === m.id ||
                                            Boolean(meta.is_disputed) ||
                                            Boolean((orderId && confirmedKeys[orderId]) || confirmedKeys[m.id]) ||
                                            ["delivered", "delivered_pending_payout", "released"].includes(status)
                                          }
                                          onClick={async () => {
                                            if (
                                              (orderId && confirmedKeys[orderId]) ||
                                              confirmedKeys[m.id] ||
                                              ["delivered", "delivered_pending_payout", "released"].includes(status)
                                            ) {
                                              return;
                                            }
                                            markConfirmedLocal([m.id]);
                                            const resolvedOrderId =
                                              orderId || (await ensureOrderForMessage(m));
                                            if (!resolvedOrderId) {
                                              setConfirmedKeys((prev) => ({ ...prev, [m.id]: false }));
                                              return;
                                            }
                                            markConfirmedLocal([m.id, resolvedOrderId]);
                                            await handleConfirmDelivery(resolvedOrderId);
                                          }}
                                          className="py-2.5 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                          <CheckCircle2 className="w-4 h-4" />
                                          <span>
                                            {Boolean((orderId && confirmedKeys[orderId]) || confirmedKeys[m.id]) ||
                                            ["delivered", "delivered_pending_payout", "released"].includes(status)
                                              ? "Confirmed"
                                              : actionBusy === orderId || actionBusy === m.id
                                              ? "Confirming..."
                                              : "Confirm Delivery"}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                              </>
                            );
                          })()}
                        </div>
                      );
                    }

                    const mine = m.sender_id === sessionUser?.id;
                    const compReason = m.metadata?.complaint_reason;

                    if (m.type === "complaint" || compReason) {
                      const cStatus = m.metadata?.complaint_status || "open";
                      const cDetails = m.metadata?.complaint_details || m.content || "";
                      const cEvidence = m.metadata?.complaint_evidence_url;

                      return (
                        <div key={m.id} className="max-w-md mx-auto">
                          <div className="bg-red-50/70 border-2 border-red-300 rounded-xl p-4 space-y-2.5 shadow-xs">
                            <div className="flex items-center justify-between border-b border-red-200/80 pb-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-red-800">
                                <AlertTriangle className="w-4 h-4" />
                                Buyer Complaint / Dispute
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                                  cStatus === "resolved"
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                    : "bg-white text-red-700 border-red-300"
                                }`}
                              >
                                {cStatus}
                              </span>
                            </div>

                            <div className="text-xs text-black space-y-1">
                              <div>
                                <strong>Reason:</strong> {compReason}
                              </div>
                              <p className="text-neutral-800 leading-relaxed">{cDetails}</p>
                            </div>

                            {cEvidence && (
                              <a
                                href={cEvidence}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block text-xs font-semibold text-red-700 underline"
                              >
                                View Attached Proof / Evidence →
                              </a>
                            )}

                            {!isSellerInRoom && cStatus === "open" && (
                              <button
                                type="button"
                                disabled={actionBusy === `resolve:${m.id}`}
                                onClick={() => handleResolveComplaint(m)}
                                className="w-full py-2 px-3 rounded-full bg-black hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition"
                              >
                                {actionBusy === `resolve:${m.id}`
                                  ? "Updating..."
                                  : "Mark Complaint Resolved"}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }

                    const prodInquiryTitle = m.metadata?.product_title;

                    if (m.type === "product_inquiry" || prodInquiryTitle) {
                      const pImg = m.metadata?.product_image;
                      const pPrice = Number(m.metadata?.product_price || 0);
                      const pFormer = m.metadata?.product_former_price;
                      const pMax = m.metadata?.product_max_price;
                      const pMoq = Number(m.metadata?.product_moq || 1);
                      const pCat = m.metadata?.product_category || "Wholesale";
                      const pPriceLabel =
                        pMax && pMax > pPrice
                          ? `₦${pPrice.toLocaleString()}-${pMax.toLocaleString()}`
                          : `₦${pPrice.toLocaleString()}`;

                      return (
                        <div key={m.id} className="max-w-md mx-auto">
                          <div className="bg-white border border-neutral-200 rounded-xl p-3 shadow-xs flex items-center gap-3">
                            {pImg && (
                              <img
                                src={pImg}
                                alt={prodInquiryTitle || "Product"}
                                className="w-16 h-16 rounded-lg object-cover border border-neutral-200 shrink-0"
                              />
                            )}
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-green-700">
                                  Order Inquiry • {pCat}
                                </span>
                                <span className="text-[10px] text-neutral-500">
                                  MOQ: {pMoq} {pMoq === 1 ? "pc" : "pcs"}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-black line-clamp-1">
                                {prodInquiryTitle}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-slate-950">
                                  {pPriceLabel}
                                </span>
                                {pFormer && pFormer > pPrice && (
                                  <span className="text-[11px] line-through text-neutral-500">
                                    ₦{Number(pFormer).toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    const mediaUrl = m.metadata?.media_url;
                    const mediaKind = m.metadata?.media_kind;

                    const quoted = m.metadata?.reply_to;
                    const reactionsMap = (m.metadata?.reactions || {}) as Record<string, string[]>;

                    return (
                      <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          data-msg-bubble="true"
                          onMouseUp={(e) => {
                            const selected = window.getSelection()?.toString().trim();
                            if (selected) {
                              captureHighlightedOrFullReply(m, e.currentTarget);
                            }
                          }}
                          className={`max-w-xs sm:max-w-md px-3.5 py-2.5 rounded-xl text-sm space-y-2 select-text ${
                            mine ? "bg-green-600 text-white" : "bg-neutral-100 text-black"
                          }`}
                        >
                          {quoted && (
                            <div
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] border-l-2 ${
                                mine
                                  ? "bg-black/15 border-white/80 text-green-50"
                                  : "bg-neutral-200/80 border-green-600 text-neutral-800"
                              }`}
                            >
                              <div className="font-bold">
                                {quoted.sender_id === sessionUser?.id ? "You" : "Other party"}
                              </div>
                              <div className="line-clamp-2">
                                {quoted.quoted_text || quoted.content}
                              </div>
                            </div>
                          )}

                          {mediaUrl && mediaKind === "image" && (
                            <a
                              href={mediaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg overflow-hidden bg-black/10"
                            >
                              <img
                                src={mediaUrl}
                                alt={m.metadata?.media_name || "Shared photo"}
                                className="max-h-72 w-full object-cover rounded-lg"
                              />
                            </a>
                          )}

                          {mediaUrl && mediaKind === "video" && (
                            <video
                              src={mediaUrl}
                              controls
                              playsInline
                              preload="metadata"
                              className="max-h-72 w-full rounded-lg bg-black"
                            />
                          )}

                          {m.content && <div className="leading-snug">{m.content}</div>}

                          <div className="pt-1 border-t border-current/15 flex flex-wrap items-center gap-1 text-[11px]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const bubbleEl = e.currentTarget.closest(
                                  '[data-msg-bubble="true"]'
                                ) as HTMLElement | null;
                                captureHighlightedOrFullReply(m, bubbleEl);
                              }}
                              className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer transition ${
                                mine
                                  ? "hover:bg-white/15 text-green-50"
                                  : "hover:bg-neutral-200 text-neutral-800"
                              }`}
                              title="Highlight specific text or click Reply to quote"
                            >
                              Reply
                            </button>
                            {CHAT_EMOJIS.map((emoji) => {
                              const rUsers = Array.isArray(reactionsMap[emoji])
                                ? reactionsMap[emoji]
                                : [];
                              const reactedByMe = Boolean(
                                sessionUser?.id && rUsers.includes(sessionUser.id)
                              );
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleReaction(m, emoji);
                                  }}
                                  className={`px-1.5 py-0.5 rounded-full border text-[11px] leading-none flex items-center gap-0.5 cursor-pointer transition ${
                                    reactedByMe
                                      ? "bg-green-100 border-green-600 text-black font-bold"
                                      : mine
                                      ? "bg-white/10 border-white/25 text-white hover:bg-white/20"
                                      : "bg-white border-neutral-200 text-neutral-800 hover:bg-neutral-200/70"
                                  }`}
                                >
                                  <span>{emoji}</span>
                                  {rUsers.length > 0 && <span>{rUsers.length}</span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                                {replyTarget && (
                  <div className="px-4 py-2 bg-green-50 border-t border-green-200 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-bold text-green-700">Replying to:</span>{" "}
                      <span className="text-black italic">"{replyTarget.excerpt}"</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyTarget(null)}
                      className="text-neutral-600 hover:text-black font-bold px-1.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
                <form
                  onSubmit={sendChatMessage}
                  className="border-t border-neutral-200 p-3 space-y-2 bg-white"
                >
                  {chatMediaFile && chatMediaPreviewUrl && (
                    <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-neutral-50 border border-neutral-200">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {chatMediaFile.type.startsWith("video/") ? (
                          <div className="w-12 h-12 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
                            <Film className="w-5 h-5" />
                          </div>
                        ) : (
                          <img
                            src={chatMediaPreviewUrl}
                            alt="Selected preview"
                            className="w-12 h-12 rounded-lg object-cover shrink-0 border border-neutral-200"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-black truncate">
                            {chatMediaFile.name}
                          </div>
                          <div className="text-[11px] text-neutral-600">
                            {(chatMediaFile.size / (1024 * 1024)).toFixed(2)} MB •{" "}
                            {chatMediaFile.type.startsWith("video/") ? "Video" : "Photo"}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearChatMediaSelection}
                        className="p-1.5 rounded-lg text-neutral-600 hover:bg-neutral-200/70 cursor-pointer"
                        title="Remove attachment"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <label
                      title="Send photo or video"
                      className="p-2.5 rounded-lg border border-neutral-300 hover:border-green-600 hover:text-green-700 text-neutral-800 bg-white cursor-pointer transition shrink-0"
                    >
                      <Paperclip className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSelectChatMedia}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="text"
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder="Bargain price, add a caption, or attach photo/video..."
                      className={`flex-1 ${inputCls}`}
                    />

                    <button
                      type="submit"
                      disabled={uploadingMedia}
                      className="px-4 py-2 rounded-lg bg-black hover:bg-slate-800 disabled:opacity-60 text-white text-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{uploadingMedia ? "Uploading..." : "Send"}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </main>
      )}

      {/* Product Reviews & Buyer Comments Modal */}
      {reviewProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-30">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 space-y-4 border border-neutral-200 relative max-h-[90vh] flex flex-col">
            <button
              type="button"
              onClick={() => setReviewProduct(null)}
              className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 absolute right-4 top-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-green-700">
                Buyer Reviews &amp; Comments
              </span>
              <h3 className="font-bold text-lg text-black pr-8">{reviewProduct.title}</h3>
              <p className="text-xs text-neutral-600">
                Sold by {sellerProfiles[reviewProduct.seller_id]?.shop_name || "Shop"}
                {sellerProfiles[reviewProduct.seller_id]?.aba_market_or_street
                  ? ` • Market: ${sellerProfiles[reviewProduct.seller_id]?.aba_market_or_street}`
                  : ""}
              </p>
            </div>

            {/* Existing Reviews List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 border-y border-neutral-200 py-3">
              {activeProductReviews.length === 0 ? (
                <p className="text-xs text-neutral-600 text-center py-6">
                  No reviews yet. Be the first buyer to leave a comment and rating on this product!
                </p>
              ) : (
                activeProductReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black">
                        {rev.reviewer_name || "Buyer"}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= rev.rating
                                ? "fill-green-600 text-green-700"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-neutral-800 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Add Review / Comment Form (Buyers only, not the product's own seller) */}
            {sessionUser?.id === reviewProduct.seller_id ? (
              <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg text-center">
                This is your own listing. Buyers can post ratings and comments here.
              </div>
            ) : (
              <form onSubmit={handleSubmitProductReview} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-800">Your Rating:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating
                              ? "fill-green-600 text-green-700"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  required
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={
                    sessionUser
                      ? "Write a comment or review about product quality, delivery, or seller communication..."
                      : "Sign in as a buyer to post a comment and rating..."
                  }
                  className={inputCls}
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewProduct(null)}
                    className="px-3.5 py-2 text-xs text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {sessionUser
                      ? reviewBusy
                        ? "Posting..."
                        : "Post Review & Comment"
                      : "Sign In as Buyer to Post"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Google Sign-In Gate Modal */}
      {showAuthModal && !sessionUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-30">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 space-y-4 border border-neutral-200 relative">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 absolute right-4 top-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-green-700 font-extrabold text-xl">
              <Store className="w-6 h-6" />
              <span>Sign in to BuyandSellers.com</span>
            </div>

            <p className="text-sm text-neutral-700">{authPromptReason}</p>

            {authError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-neutral-50 disabled:opacity-60 text-black font-semibold py-2.5 px-4 rounded-xl border border-neutral-300 shadow-sm text-sm cursor-pointer transition"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.11C3.23 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.26C.46 8.21 0 10.05 0 12s.46 3.79 1.26 5.39l4.02-3.11z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.7 1.26 6.61l4.02 3.11c.95-2.85 3.6-4.97 6.72-4.97z"
                />
              </svg>
              <span>{authBusy ? "Redirecting to Google..." : "Continue with Google"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Start Selling / Seller Setup Modal */}
      {showStartSellingModal && sessionUser && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-30">
          <form
            onSubmit={handleSaveSellerSetup}
            className="bg-white text-black rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-3.5 border border-neutral-200 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-black">Start Selling on BuyandSellers.com</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-green-100 text-green-900 font-semibold">
                {isRegisteredSeller ? "Registered Seller" : "Seller Setup"}
              </span>
            </div>

            <div className="rounded-xl bg-black text-white px-3 py-1.5 flex items-center gap-2 overflow-hidden border border-slate-800">
              <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-600 text-white">
                Sellers Scroller
              </span>
              <div className="overflow-hidden flex-1 whitespace-nowrap text-[11px] font-medium">
                <div className="buycom-role-ticker">
                  <span className="pr-10">
                    {scrollerMsgs.filter((m) => m.audience === "seller" || m.audience === "all").length > 0
                      ? scrollerMsgs
                          .filter((m) => m.audience === "seller" || m.audience === "all")
                          .map((m) => m.text)
                          .join("   •   ")
                      : "Seller Notice: Keep all chats and payments inside BuyandSellers.com • Verify NIN, Bank & CAC for faster trust"}
                  </span>
                  <span className="pr-10" aria-hidden="true">
                    {scrollerMsgs.filter((m) => m.audience === "seller" || m.audience === "all").length > 0
                      ? scrollerMsgs
                          .filter((m) => m.audience === "seller" || m.audience === "all")
                          .map((m) => m.text)
                          .join("   •   ")
                      : "Seller Notice: Keep all chats and payments inside BuyandSellers.com • Verify NIN, Bank & CAC for faster trust"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSellerOnboardingStep("personal")}
                className={`flex-1 py-2 px-3 rounded-lg border text-center cursor-pointer transition ${
                  sellerOnboardingStep === "personal"
                    ? "bg-black text-white border-slate-900"
                    : "bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100"
                }`}
              >
                1. Personal Details
              </button>
              <button
                type="button"
                onClick={handleContinueToShopStep}
                className={`flex-1 py-2 px-3 rounded-lg border text-center cursor-pointer transition ${
                  sellerOnboardingStep === "shop"
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100"
                }`}
              >
                2. Aba Shop &amp; Payout
              </button>
            </div>

            {sellerOnboardingStep === "personal" ? (
              <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-black">
                  Step 1: Personal Details (Required Before Shop Info)
                </div>
                <p className="text-[11px] text-neutral-700">
                  Enter your name, phone number, address, and 11-digit NIN first before filling in your Aba shop details.
                </p>

                <input
                  type="text"
                  required
                  placeholder="Full Name / Seller Name"
                  value={sellerFullName}
                  onChange={(e) => setSellerFullName(e.target.value)}
                  className={inputCls}
                />

                <input
                  type="tel"
                  required
                  placeholder="Phone Number (e.g., 0803 000 0000)"
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  className={inputCls}
                />

                <input
                  type="text"
                  required
                  placeholder="Personal / Residential Address"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  className={inputCls}
                />

                <input
                  type="text"
                  required
                  maxLength={11}
                  placeholder="11-Digit NIN"
                  value={sellerNin}
                  onChange={(e) => setSellerNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
                  className={inputCls}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-950 truncate">
                    <strong>{sellerFullName}</strong> • {sellerPhone} • NIN: {sellerNin}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSellerOnboardingStep("personal")}
                    className="font-bold text-emerald-800 underline shrink-0 cursor-pointer"
                  >
                    Edit Personal
                  </button>
                </div>

            <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-black">
                  Shop Owner Verification
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-800">
                  {abaVerifiedFlag
                    ? "Verified"
                    : abaVerificationStatus === "pending_review"
                    ? "Pending Review"
                    : "Unverified"}
                </span>
              </div>

              <input
                type="text"
                required
                placeholder="Shop Name (Shown on Product Pages — e.g. Chidi Electronics)"
                value={sellerShopName}
                onChange={(e) => setSellerShopName(e.target.value)}
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={sellerState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setSellerState(nextState);
                    const lgas = NIGERIA_STATES_AND_LGAS[nextState] || [];
                    if (lgas.length > 0 && !lgas.includes(abaLga)) {
                      setAbaLga(lgas[0]);
                    }
                  }}
                  className={inputCls}
                >
                  {Object.keys(NIGERIA_STATES_AND_LGAS).map((st) => (
                    <option key={st} value={st}>{st} State</option>
                  ))}
                </select>
                <select
                  value={abaLga}
                  onChange={(e) => setAbaLga(e.target.value)}
                  className={inputCls}
                >
                  {(NIGERIA_STATES_AND_LGAS[sellerState] || ["Aba South", "Aba North"]).map((lga) => (
                    <option key={lga} value={lga}>{lga} LGA</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Market / Plaza / Street in Aba (e.g. Ariaria Int'l, Ngwa Rd, Cemetery Rd)"
                value={abaMarketOrStreet}
                onChange={(e) => setAbaMarketOrStreet(e.target.value)}
                className={inputCls}
              />

              <input
                type="text"
                placeholder="CAC Registered Business Name (Required for Verification)"
                value={sellerCacBusinessName}
                onChange={(e) => setSellerCacBusinessName(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="CAC Registration / BN / RC Number (Required for Verification)"
                value={permitOrCacRef}
                onChange={(e) => setPermitOrCacRef(e.target.value)}
                className={inputCls}
              />
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-700">
                  CAC Certificate / Business Registration Picture (Image)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCacCertFile(e.target.files?.[0] || null)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-800">
                  CAC Certificate / Business Registration Photo (Image)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setShopProofFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-neutral-800 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-neutral-300 file:bg-white file:text-black file:font-semibold hover:file:bg-neutral-100 cursor-pointer"
                />
                {shopProofUrl && !shopProofFile && (
                  <div className="text-[11px] text-emerald-700 truncate">
                    Proof uploaded: {shopProofUrl}
                  </div>
                )}
              </div>
            </div>

            <select
              value={sellerBankCode}
              onChange={(e) => setSellerBankCode(e.target.value)}
              className={inputCls}
            >
              <option value="">Select Payout Bank (for Auto-Verification)</option>
              <option value="044">Access Bank</option>
              <option value="011">First Bank of Nigeria</option>
              <option value="214">FCMB</option>
              <option value="070">Fidelity Bank</option>
              <option value="058">GTBank</option>
              <option value="50211">Kuda Microfinance Bank</option>
              <option value="50515">Moniepoint MFB</option>
              <option value="999992">OPay</option>
              <option value="999991">PalmPay</option>
              <option value="076">Polaris Bank</option>
              <option value="221">Stanbic IBTC</option>
              <option value="232">Sterling Bank</option>
              <option value="033">UBA</option>
              <option value="032">Union Bank</option>
              <option value="035">Wema Bank</option>
              <option value="057">Zenith Bank</option>
            </select>

            <input
              type="text"
              placeholder="10-Digit Payout Account Number"
              maxLength={10}
              value={sellerAcctNumber}
              onChange={(e) => setSellerAcctNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={inputCls}
            />

            <input
              type="text"
              placeholder="Name on Bank Account (Auto-filled on Verify)"
              value={sellerBankAccountName}
              onChange={(e) => setSellerBankAccountName(e.target.value)}
              className={inputCls}
            />

                        <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-[11px]">
              <div className="flex items-center gap-2.5 min-w-0">
                {(faceSnapshotDataUrl || faceSnapshotUrl) && (
                  <img
                    src={faceSnapshotDataUrl || faceSnapshotUrl || ""}
                    alt="Seller face scan"
                    className="h-10 w-10 rounded-lg object-cover border border-neutral-300 shrink-0"
                  />
                )}
                <span className="text-neutral-700 font-medium leading-snug">
                  {faceSignature?.length
                    ? "Face scan captured for admin review & payout protection."
                    : "Required: Scan your face so admin can verify your identity."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingSaveAfterFace(false);
                  setFaceModalMode("enroll");
                  setFaceModalOpen(true);
                }}
                className="shrink-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 font-semibold text-neutral-900 hover:bg-neutral-100"
              >
                {faceSignature?.length ? "Re-Scan Face" : "Scan Face (Required)"}
              </button>
            </div>

            <button
              type="button"
              disabled={sellerVerifyBusy}
              onClick={() => void handleAutoVerifySeller()}
              className="w-full py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition"
            >
              {sellerVerifyBusy
                ? "Verifying Bank Account & Name..."
                : "Verify Bank Account & Activate Payouts"}
            </button>

            {(sellerVerifyReport?.bank || (sellerVerifyReport as any)?.nin) && (
              <div className="rounded-xl bg-white border border-neutral-200 p-2.5 space-y-1 text-[11px]">
                {(sellerVerifyReport as any)?.nin && (
                  <div className={(sellerVerifyReport as any).nin.verified ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                    {(sellerVerifyReport as any).nin.verified ? "✓ " : "⚠ "}
                    {(sellerVerifyReport as any).nin.message}
                  </div>
                )}
                {sellerVerifyReport?.bank && (
                  <div className={sellerVerifyReport.bank.verified ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                    {sellerVerifyReport.bank.verified ? "✓ " : "⚠ "}
                    {sellerVerifyReport.bank.message}
                  </div>
                )}
              </div>
            )}

              </div>
            )}

            {sellerStatusMsg && (
              <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs text-black font-medium">
                {sellerStatusMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {isRegisteredSeller && (
                <button
                  type="button"
                  onClick={() => {
                  if (!assertVerifiedBeforeListing()) return;
                    setShowStartSellingModal(false);
                    openSellerPostModal();
                  }}
                  className="px-3.5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold cursor-pointer"
                >
                  + List a Product Now
                </button>
              )}

              <div className="flex gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setShowStartSellingModal(false)}
                  className="px-3.5 py-2 text-xs text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">
                    Available Earnings Balance
                  </span>
                  <span className="text-sm font-extrabold text-emerald-700">
                    ₦{Number(profile?.available_balance || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="Amount to withdraw (₦)"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    disabled={withdrawBusy}
                    onClick={handleWithdrawBalance}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {withdrawBusy ? "Sending..." : "Withdraw"}
                  </button>
                </div>
                {withdrawMsg && (
                  <p className="text-[11px] font-medium text-emerald-900">{withdrawMsg}</p>
                )}
              </div>

                <button
                  type="submit"
                  disabled={actionBusy === "seller_setup"}
                  className="px-4 py-2 rounded-lg bg-black hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {actionBusy === "seller_setup" ? "Saving..." : "Save Seller Profile"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Post / Edit Product Modal (Registered Sellers Only) */}
      {showPostModal && sessionUser && isRegisteredSeller && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-30">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white text-black rounded-2xl max-w-md w-full max-h-[88vh] overflow-y-auto p-6 space-y-3 border border-neutral-200 shadow-xl"
          >
            <h3 className="font-bold text-lg text-black">
              {editingProduct ? "Edit Wholesale Listing" : "List a Wholesale Product"}
            </h3>
            <input
              type="text"
              required
              placeholder="Product title (e.g. Wholesale 15A Short Bob Wigs)"
              value={prodTitle}
              onChange={(e) => setProdTitle(e.target.value)}
              className={inputCls}
            />
            <select
              value={prodCategory}
              onChange={(e) => setProdCategory(e.target.value)}
              className={inputCls}
            >
              {SELLER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="relative">
              <ImagePlus className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Product image URL or uploaded image"
                value={prodImageUrl}
                onChange={(e) => setProdImageUrl(e.target.value)}
                className={`${inputCls} pl-9`}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black hover:bg-neutral-800 text-white font-semibold cursor-pointer transition">
                <span>Upload Main Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleSelectProductFiles(e.target.files, "main");
                    e.currentTarget.value = "";
                  }}
                />
              </label>
              {prodImageUrl && (
                <button
                  type="button"
                  onClick={() => setProdImageUrl("")}
                  className="text-[11px] font-semibold text-neutral-600 hover:text-black cursor-pointer"
                >
                  Clear image
                </button>
              )}
            </div>
            {prodImageUrl && (
              <div className="pt-1">
                <img
                  src={prodImageUrl}
                  alt="Main product preview"
                  className="w-20 h-20 rounded-xl object-cover border border-neutral-300"
                />
              </div>
            )}
            <textarea
              placeholder="Description / specifications"
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              className={inputCls}
              rows={2}
            />
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2">
              <div className="text-xs font-extrabold text-black">
                Product Specification
              </div>
              <textarea
                placeholder="Write product specification (e.g., Size, Material, Capacity, Model, Color, Power)"
                value={sellerSpecInput}
                onChange={(e) => setSellerSpecInput(e.target.value)}
                className={inputCls}
                rows={2}
              />
              <textarea
                placeholder="More info about this product for buyers (optional)"
                value={sellerMoreDetailsInput}
                onChange={(e) => setSellerMoreDetailsInput(e.target.value)}
                className={inputCls}
                rows={2}
              />
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-black">
                  More Images (Extra Photos for Buyers) ({extractImageSources(sellerMoreImagesInput).length})
                </div>
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-600 hover:bg-green-700 text-white text-[11px] font-bold cursor-pointer transition">
                  <span>+ Add Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void handleSelectProductFiles(e.target.files, "more");
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>
              <textarea
                placeholder="Paste more image URLs (one per line or separated by commas)"
                value={sellerMoreImagesInput}
                onChange={(e) => setSellerMoreImagesInput(e.target.value)}
                className={inputCls}
                rows={2}
              />
              {(() => {
                const thumbs = extractImageSources(sellerMoreImagesInput);
                if (thumbs.length === 0) return null;
                return (
                  <div className="flex items-center gap-2 overflow-x-auto pt-1">
                    {thumbs.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative shrink-0">
                        <img
                          src={url}
                          alt={`Extra preview ${idx + 1}`}
                          className="w-12 h-12 rounded-lg object-contain p-0.5 bg-neutral-100 border border-neutral-300"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const remaining = thumbs.filter((_, i) => i !== idx);
                            setSellerMoreImagesInput(remaining.join("\n"));
                          }}
                          title="Delete photo"
                          className="mt-1 w-full px-1 py-0.5 rounded bg-red-600 text-white text-[9px] font-bold hover:bg-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
            <div className="space-y-1">
              <input
                type="text"
                required
                placeholder="Price or Former / Current (e.g. 25000 / 18000)"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                className={inputCls}
              />
              <p className="text-[11px] text-neutral-600">
                Use a slash (/) to set <strong>Former / Current</strong> price (e.g.{" "}
                <code className="text-neutral-800">25000 / 18000</code>).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="1"
                placeholder="Former price (optional)"
                value={prodFormerPrice}
                onChange={(e) => setProdFormerPrice(e.target.value)}
                className={inputCls}
              />
              <input
                type="number"
                min="1"
                placeholder="Max price (₦ optional)"
                value={prodMaxPrice}
                onChange={(e) => setProdMaxPrice(e.target.value)}
                className={inputCls}
              />
            </div>
            <input
              type="number"
              required
              min="1"
              placeholder="Minimum Order Quantity (MOQ)"
              value={prodMoq}
              onChange={(e) => setProdMoq(e.target.value)}
              className={inputCls}
            />
            <div className="flex justify-end gap-2 pt-3 mt-2 border-t border-neutral-200 bg-white sticky bottom-0">
              <button
                type="button"
                onClick={() => {
                  setShowPostModal(false);
                  resetProductForm();
                }}
                className="px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  actionBusy === "create_product" ||
                  (editingProduct ? actionBusy === `edit:${editingProduct.id}` : false)
                }
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium cursor-pointer"
              >
                {editingProduct ? "Save Changes" : "Publish Listing"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contact Us Modal (Logged-In Buyers & Sellers) */}
      {showContactAdminModal && sessionUser && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-30">
          <form
            onSubmit={handleSendSupportToAdmin}
            className="bg-white text-black rounded-2xl max-w-md w-full p-6 space-y-3.5 border border-neutral-200 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-black font-bold text-lg">
                <LifeBuoy className="w-5 h-5 text-green-700" />
                <span>Contact Admin</span>
              </div>
              <button
                type="button"
                onClick={() => setShowContactAdminModal(false)}
                className="p-1 rounded-lg text-neutral-500 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-neutral-700 flex items-center justify-between bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2">
              <span>Sending as:</span>
              <span className="font-bold text-black">
                {isRegisteredSeller ? "Seller Section" : "Buyer Section"} ({sessionUser.email || sessionUser.id.slice(0, 8)})
              </span>
            </div>

            <input
              type="text"
              required
              placeholder="Subject (e.g., Aba shop verification, payout, order help)"
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              className={inputCls}
            />

            <textarea
              required
              rows={4}
              placeholder="Write your message to the BuyandSellers.com admin team..."
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              className={inputCls}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowContactAdminModal(false)}
                className="px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={supportBusy}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {supportBusy ? "Sending..." : "Send to Admin"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Buyer Raise a Complaint Modal */}
      {showComplaintModal && sessionUser && selectedConv && !isSellerInRoom && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-30">
          <form
            onSubmit={handleRaiseComplaint}
            className="bg-white text-black rounded-2xl max-w-md w-full p-6 space-y-3.5 border border-neutral-200 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-700 font-bold text-lg">
                <AlertTriangle className="w-5 h-5" />
                <span>Raise a Complaint</span>
              </div>
              <button
                type="button"
                onClick={() => setShowComplaintModal(false)}
                className="p-1 rounded-lg text-neutral-500 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-700">
              Report an issue with this order. Raising a complaint pauses escrow payout release until you mark the issue resolved.
            </p>

            <select
              value={complaintReason}
              onChange={(e) => setComplaintReason(e.target.value)}
              className={inputCls}
            >
              <option value="Item Not Received / Delayed">Item Not Received / Delayed</option>
              <option value="Wrong Item or Specification">Wrong Item or Specification</option>
              <option value="Damaged or Defective Goods">Damaged or Defective Goods</option>
              <option value="Incomplete Quantity">Incomplete Quantity</option>
              <option value="Seller Unresponsive / Other">Seller Unresponsive / Other</option>
            </select>

            <textarea
              required
              rows={3}
              placeholder="Explain what went wrong and what resolution you expect..."
              value={complaintDetails}
              onChange={(e) => setComplaintDetails(e.target.value)}
              className={inputCls}
            />

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-neutral-800">
                Attach Photo or Video Proof (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setComplaintFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-neutral-800 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-neutral-300 file:bg-white file:text-black file:font-semibold hover:file:bg-neutral-100 cursor-pointer"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowComplaintModal(false)}
                className="px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={complaintBusy}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {complaintBusy ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Seller Payment Request Modal */}
      {showReqModal && selectedConv && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-30">
          <form
            onSubmit={handleSendPaymentRequest}
            className="bg-white text-black rounded-2xl max-w-md w-full p-6 space-y-3 border border-neutral-200 shadow-xl"
          >
            <h3 className="font-bold text-lg text-black">Send Escrow Payment Request</h3>
            <input
              type="number"
              required
              min="1"
              step="any"
              placeholder="Agreed unit price (₦)"
              value={agreedPrice}
              onChange={(e) => setAgreedPrice(e.target.value)}
              className={inputCls}
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Agreed quantity"
              value={agreedQty}
              onChange={(e) => setAgreedQty(e.target.value)}
              className={inputCls}
            />
            {Number(agreedPrice) > 0 && Number(agreedQty) > 0 && (
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200 text-xs text-neutral-800 space-y-1">
                <div>
                  Total: <strong>₦{(Number(agreedPrice) * Number(agreedQty)).toLocaleString()}</strong>
                </div>
                {(() => {
                  const grossOrder = Number(agreedPrice) * Number(agreedQty);
                  const feeAmt = computeCustomCommission(grossOrder);
                  const netPayout = Math.max(0, grossOrder - feeAmt);
                  return (
                    <>
                      <div>
                        Platform fee:{" "}
                        <strong>₦{feeAmt.toLocaleString()}</strong>
                      </div>
                      <div>
                        Estimated seller payout:{" "}
                        <strong>₦{netPayout.toLocaleString()}</strong>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReqModal(false)}
                className="px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium cursor-pointer"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}
    
      {detailProduct && (() => {
        const gallery = getProductGalleryImages(detailProduct);
        const activeImg = gallery[activeDetailImgIdx] || gallery[0] || "";
        const strippedForDetail = stripInternalPriceTag(detailProduct.description);
        const meta = extractEmbeddedProductMeta(strippedForDetail);
        const brandVal = detailProduct.brand || meta.brand;
        const modelVal = detailProduct.model_name || meta.modelName;
        const warrantyVal = detailProduct.warranty_info || meta.warrantyInfo;
        const whatItIsVal = detailProduct.what_it_is || meta.whatItIs || meta.plainDescription;
        const specsVal = detailProduct.specs || meta.specs;
        const sellerObj = sellerProfiles[detailProduct.seller_id];

        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white text-black rounded-2xl max-w-3xl w-full p-6 space-y-5 border border-neutral-200 shadow-2xl my-auto">
              <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-green-50 text-green-800 border border-green-200">
                    Product Details &amp; Specifications
                  </span>
                  <h3 className="text-lg font-extrabold text-black mt-1.5">
                    {detailProduct.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  className="px-3 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-black cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <div className="aspect-square rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center p-3">
                    {activeImg ? (
                      <img
                        src={activeImg}
                        alt={detailProduct.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-neutral-500">No image uploaded</span>
                    )}
                  </div>
                  {gallery.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveDetailImgIdx(idx)}
                          className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                            idx === activeDetailImgIdx
                              ? "border-green-600 ring-2 ring-green-600"
                              : "border-neutral-200 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`Sample ${idx + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => { const btn = (e.currentTarget as HTMLImageElement).closest("button"); if (btn) (btn as HTMLElement).style.display = "none"; }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-extrabold text-green-700">
                      ₦{Number(detailProduct.base_price || 0).toLocaleString()}
                    </span>
                    {detailProduct.former_price && (
                      <span className="text-xs line-through text-neutral-500">
                        ₦{Number(detailProduct.former_price).toLocaleString()}
                      </span>
                    )}
                    <span className="text-[11px] text-neutral-600">
                      • MOQ: {detailProduct.moq || 1}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
                    <div className="font-extrabold text-black uppercase text-[11px]">
                      What This Product Is
                    </div>
                    <p className="text-neutral-800 leading-relaxed">
                      {whatItIsVal || "Seller has not added an extra overview yet."}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
                    <div className="font-extrabold text-black uppercase text-[11px]">
                      Specifications
                    </div>
                    <p className="text-neutral-800 leading-relaxed whitespace-pre-line">
                      {specsVal || "No technical specifications listed."}
                    </p>
                    {(brandVal || modelVal || warrantyVal) && (
                      <div className="pt-1.5 border-t border-neutral-200 grid grid-cols-1 gap-1 text-[11px] text-neutral-700">
                        {brandVal && <div><span className="font-bold">Brand:</span> {brandVal}</div>}
                        {modelVal && <div><span className="font-bold">Model:</span> {modelVal}</div>}
                        {warrantyVal && <div><span className="font-bold">Warranty:</span> {warrantyVal}</div>}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-neutral-700">
                    <span className="font-bold">Seller:</span>{" "}
                    {sellerObj?.shop_name || sellerObj?.full_name || "Marketplace Seller"}
                    {sellerObj?.confirmed_by_admin ? ` • Confirmed by ${sellerObj.confirmed_by_admin}` : ""}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {viewedProduct && (() => {
        const activeViewed = products.find((item) => item.id === viewedProduct.id) || viewedProduct;
        const extraData = parseSellerProductExtras(activeViewed.description);
        const moreInfoText = (extraData.moreDetails || extraData.spec || "").trim();

        const extraFromText = extractImageSources(activeViewed.description || "");
        const extraFromField = extractImageSources((extraData.moreImages || []).join("\n"));
        const rawExtras = parseSellerProductExtras(activeViewed.description || "");
        const isEditingThis = Boolean(
          (editingProduct && editingProduct.id === activeViewed.id) ||
            (!editingProduct && showPostModal)
        );
        const draftExtraList = isEditingThis
          ? sellerMoreImagesInput
              .split(/\n+/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
        const savedExtraList = Array.isArray(rawExtras.moreImages)
          ? rawExtras.moreImages
              .map((s) => String(s || "").trim())
              .filter(Boolean)
          : [];
        const mainPhotoUrl =
          isEditingThis && prodImageUrl !== undefined
            ? prodImageUrl.trim()
            : (activeViewed.image_url || "").trim();

        const combinedExtra = isEditingThis
          ? Array.from(new Set([...draftExtraList, ...savedExtraList]))
          : savedExtraList;

        const gallery = Array.from(
          new Set(
            [mainPhotoUrl, ...combinedExtra].filter(
              (u) =>
                Boolean(u) &&
                (u.startsWith("data:image/") ||
                  u.startsWith("data:video/") ||
                  u.startsWith("http://") ||
                  u.startsWith("https://") ||
                  u.startsWith("/"))
            )
          )
        );

        const activeIndex = gallery.length > 0 ? Math.min(viewedImgIdx, gallery.length - 1) : 0;
        const focusedPhoto = gallery[activeIndex] || "";
        const shopProfile = sellerProfiles[activeViewed.seller_id];
        const productFeedbacks = reviewsByProduct[activeViewed.id] || [];

        return (
          <div
            onClick={() => setViewedProduct(null)}
            className="fixed inset-0 bg-black/55 flex items-center justify-center p-4 z-50 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white text-black rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-5 space-y-4 border border-neutral-200 shadow-2xl my-auto"
            >
              <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-green-700">
                    {activeViewed.category || "Wholesale Product"}
                  </div>
                  <h3 className="text-base font-extrabold text-black mt-0.5">
                    {activeViewed.title}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                    <span className="text-base font-extrabold text-green-700">
                      ₦{Number(activeViewed.base_price || 0).toLocaleString()}
                    </span>
                    {activeViewed.former_price && (
                      <span className="text-xs line-through text-neutral-500">
                        ₦{Number(activeViewed.former_price).toLocaleString()}
                      </span>
                    )}
                    <span className="text-[11px] text-neutral-600">
                      • MOQ: {activeViewed.moq || 1}
                    </span>
                    <span className="text-[11px] text-neutral-600">
                      • {shopProfile?.shop_name || shopProfile?.full_name || "Seller"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewedProduct(null)}
                  className="px-3 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-black cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="space-y-3">
                {focusedPhoto && (
                  <div className="h-52 rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center p-2">
                    {isVideoMediaSource(focusedPhoto) ? (
                      <video
                        src={focusedPhoto}
                        controls
                        playsInline
                        className="w-full h-full object-contain bg-black rounded-lg"
                      />
                    ) : (
                      <img
                        src={focusedPhoto}
                        alt={`${activeViewed.title} - selected photo`}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                )}

                {gallery.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-extrabold uppercase text-black">
                      Product Photos ({gallery.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {gallery.map((photoUrl, idx) => {
                        const isVid = isVideoMediaSource(photoUrl);
                        return (
                          <div
                            key={`auto-fit-photo-${idx}`}
                            className={`relative h-28 w-full rounded-xl border p-1.5 bg-neutral-100 flex flex-col items-center justify-center overflow-hidden transition ${
                              idx === activeIndex
                                ? "border-green-600 ring-2 ring-green-600 bg-white"
                                : "border-neutral-200 hover:border-green-500"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setViewedImgIdx(idx)}
                              className="w-full h-full flex items-center justify-center overflow-hidden cursor-pointer"
                            >
                              {isVid ? (
                                <video
                                  src={photoUrl}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-contain rounded"
                                />
                              ) : (
                                <img
                                  src={photoUrl}
                                  alt={`Product photo ${idx + 1}`}
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    const img = e.currentTarget as HTMLImageElement;
                                    img.style.display = "none";
                                    const fb = img.parentElement?.querySelector("[data-img-fallback]") as HTMLElement | null;
                                    if (fb) fb.style.display = "flex";
                                  }}
                                />
                              )}
                              <span
                                data-img-fallback="true"
                                style={{ display: "none" }}
                                className="w-full h-full flex-col items-center justify-center text-[10px] font-semibold text-neutral-600 text-center px-1 gap-0.5"
                              >
                                <span>Photo {idx + 1} unavailable</span>
                                <span className="text-[9px] text-neutral-400 break-all line-clamp-2">
                                  {photoUrl.startsWith("data:") ? "Invalid image data" : photoUrl}
                                </span>
                              </span>
                            </button>
                            {sessionUser && activeViewed.seller_id === sessionUser.id && gallery.length > 0 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextGallery = gallery.filter((_, i) => i !== idx);
                                  const nextMain = nextGallery[0] || "";
                                  const nextExtras = nextGallery.slice(1);
                                  setProdImageUrl(nextMain);
                                  setSellerMoreImagesInput(nextExtras.join("\n"));
                                  setViewedImgIdx(0);
                                  const updatedDesc = (() => {
                                    const cleaned = stripInternalPriceTag(activeViewed.description || "");
                                    const specBlock = packSellerProductExtras(
                                      "",
                                      rawExtras.spec,
                                      rawExtras.moreDetails,
                                      nextExtras.join("\n")
                                    );
                                    const baseOnly = cleaned.replace(/(?:\n|\\n)===BUYCOM_SPEC===[\s\S]*$/, "");
                                    return specBlock ? `${baseOnly}${specBlock}` : baseOnly;
                                  })();
                                  setProducts((prev) =>
                                    prev.map((p) =>
                                      p.id === activeViewed.id
                                        ? { ...p, image_url: nextMain || null, description: updatedDesc }
                                        : p
                                    )
                                  );
                                  void supabase
                                    .from("products")
                                    .update({ image_url: nextMain || null, description: updatedDesc })
                                    .eq("id", activeViewed.id)
                                    .eq("seller_id", sessionUser.id);
                                }}
                                title="Delete photo"
                                className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold hover:bg-red-700 cursor-pointer"
                              >
                                Delete Photo
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-1">
                <div className="text-[11px] font-extrabold uppercase text-black">
                  More Info
                </div>
                {moreInfoText ? (
                  <p className="text-xs text-neutral-800 whitespace-pre-line leading-relaxed">
                    {moreInfoText}
                  </p>
                ) : (
                  <div className="min-h-[1rem]" />
                )}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2">
                <div className="text-[11px] font-extrabold uppercase text-black">
                  Feedback ({productFeedbacks.length})
                </div>
                {productFeedbacks.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {productFeedbacks.map((rev, idx) => (
                      <div
                        key={rev.id || `${idx}`}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-black">
                            {rev.reviewer_name || "Buyer"}
                          </span>
                          {typeof rev.rating === "number" && (
                            <span className="text-[11px] font-bold text-green-700">
                              ★ {rev.rating}/5
                            </span>
                          )}
                        </div>
                        <p className="text-neutral-800 whitespace-pre-line">
                          {rev.comment || ""}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-500">
                    No feedback yet for this product.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}
</div>
      <FaceScanModal
        open={faceModalOpen}
        title={
          faceModalMode === "verify_change"
            ? "Verify Face Before Updating Payout Details"
            : "Enroll Seller Face Scan"
        }
        subtitle={
          faceModalMode === "verify_change"
            ? "You are modifying sensitive seller or bank payout details. Scan your face to confirm it is still you."
            : "Capture a clear live face scan to protect future bank account or profile changes."
        }
        referenceSignature={faceModalMode === "verify_change" ? (savedFaceSignature || faceSignature) : null}
        onVerified={handleFaceScanVerified}
        onClose={() => {
          setFaceModalOpen(false);
          setPendingSaveAfterFace(false);
        }}
      />
    </>
);
}
