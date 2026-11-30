import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
const TELEGRAM_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Payload = Record<string, unknown>;

interface TelegramMessage {
  type: "contact" | "order" | "cart";
  data: Payload;
}

// Telegram HTML rejimida <, > va & belgilarini qochirmasak, xabar yuborilmaydi
const esc = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const formatContactMessage = (data: Payload): string => {
  return `
🆕 <b>YANGI KONTAKT MUROJAAT</b>

👤 <b>Ism:</b> ${esc(data.name)}
📧 <b>Email:</b> ${esc(data.email)}
💬 <b>Xabar:</b>
${esc(data.message)}

⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}
  `.trim();
};

const formatOrderMessage = (data: Payload): string => {
  return `
🛒 <b>YANGI BUYURTMA</b>

👤 <b>Ism:</b> ${esc(data.name)}
📞 <b>Telefon:</b> ${esc(data.phone)}
📦 <b>Mahsulot:</b> ${esc(data.product)}
🔢 <b>Soni:</b> ${esc(data.quantity)}
${data.comment ? `💭 <b>Izoh:</b> ${esc(data.comment)}` : ''}

⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}
  `.trim();
};

const formatCartMessage = (data: Payload): string => {
  const items = Array.isArray(data.items) ? (data.items as Payload[]) : [];
  const itemsList = items.map((item, index) =>
    `${index + 1}. ${esc(item.name)} - ${esc(item.quantity)} dona`
  ).join('\n');

  return `
🛍️ <b>YANGI SAVATCHA BUYURTMA</b>

📋 <b>Mahsulotlar:</b>
${itemsList}

📊 <b>Jami mahsulotlar:</b> ${esc(data.totalItems)} dona

⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}
  `.trim();
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      throw new Error("Telegram credentials not configured");
    }

    const { type, data }: TelegramMessage = await req.json();
    console.log("Received message type:", type);

    let message = "";
    switch (type) {
      case "contact":
        message = formatContactMessage(data);
        break;
      case "order":
        message = formatOrderMessage(data);
        break;
      case "cart":
        message = formatCartMessage(data);
        break;
      default:
        throw new Error("Invalid message type");
    }

    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await fetch(telegramUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: "HTML",
      }),
    });

    const result = await response.json();
    console.log("Telegram API response:", result);

    if (!response.ok) {
      throw new Error(`Telegram API error: ${JSON.stringify(result)}`);
    }

    return new Response(
      JSON.stringify({ success: true, message: "Xabar yuborildi" }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error sending to Telegram:", error);
    const message = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ success: false, error: message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
