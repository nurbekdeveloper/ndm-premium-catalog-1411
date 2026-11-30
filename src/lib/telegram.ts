// < va > belgilari Telegram HTML rejimini buzadi va xabar yetib bormaydi.
// Server tomonda ham qochiriladi, bu esa qo'shimcha himoya (eski funksiya versiyasi uchun ham).
const sanitize = (value: unknown): unknown => {
  if (typeof value === "string") return value.replace(/</g, "‹").replace(/>/g, "›");
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, sanitize(v)]));
  }
  return value;
};

// Supabase kutubxonasi faqat forma yuborilganda yuklanadi — bosh sahifa yengilroq bo'ladi
export const sendToTelegram = async (body: { type: "contact" | "order" | "cart"; data: unknown }) => {
  const { supabase } = await import("@/integrations/supabase/client");
  return supabase.functions.invoke("send-to-telegram", { body: { ...body, data: sanitize(body.data) } });
};
