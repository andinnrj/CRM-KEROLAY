import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://sbibuejipzdplnphxmud.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNiaWJ1ZWppcHpkcGxucGh4bXVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0ODU1NjUsImV4cCI6MjA5ODA2MTU2NX0.E0LrYDJrThWUjP3CPT-KeDgiK0Duu1hRTYhAT_OYWhI";

export const trackingSupabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
    storageKey: "hotmetrics-tracking-auth",
  },
});

export const tracking = () =>
  trackingSupabase.schema("tracking" as never) as ReturnType<typeof trackingSupabase.schema>;
