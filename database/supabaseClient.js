const { createClient } = require("@supabase/supabase-js");

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env");
}

// Service role key = SOLO backend (server). NO exponer al cliente.
const supabase = createClient(url, key, {
  auth: { persistSession: false }
});

module.exports = { supabase };
console.log("SUPABASE_URL =", process.env.SUPABASE_URL);
console.log(
  "SUPABASE_KEY prefix =",
  (process.env.SUPABASE_SERVICE_ROLE_KEY || "").slice(0, 12)
);
(async () => {
  const { data, error } = await supabase.from("batches").select("id").limit(1);
  console.log("SUPABASE TEST:", error ? error.message : "OK");
})();
