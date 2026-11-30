// Supabase kutubxonasi faqat forma yuborilganda yuklanadi — bosh sahifa yengilroq bo'ladi
export const sendToTelegram = async (body: { type: "contact" | "order" | "cart"; data: unknown }) => {
  const { supabase } = await import("@/integrations/supabase/client");
  return supabase.functions.invoke("send-to-telegram", { body });
};
