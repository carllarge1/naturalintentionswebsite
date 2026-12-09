import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase env");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false } });

const { data, error } = await admin.auth.admin.generateLink({
  type: "recovery",
  email: "naturalintentions82@gmail.com",
});

if (error) {
  console.error("generateLink failed:", error.message);
  process.exit(1);
}

const hashed = data?.properties?.hashed_token;
if (!hashed) {
  console.error("No hashed_token in response");
  process.exit(1);
}

const direct = `https://naturalintentionssoap.up.railway.app/auth/callback?token_hash=${encodeURIComponent(
  hashed,
)}&type=recovery&next=${encodeURIComponent("/reset-password")}`;

console.log("DIRECT_LINK:", direct);
