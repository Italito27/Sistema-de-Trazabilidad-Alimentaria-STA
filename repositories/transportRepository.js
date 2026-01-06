const { supabase } = require("../database/supabaseClient");

async function createTransport({ batch_id, temperature_c, delivery_date, carrier }) {
  const { data, error } = await supabase
    .from("transports")
    .insert([{ batch_id, temperature_c, delivery_date, carrier: carrier ?? null }])
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

async function listTransports() {
  const { data, error } = await supabase
    .from("transports")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

async function listTransportsByBatch(batch_id) {
  const { data, error } = await supabase
    .from("transports")
    .select("*")
    .eq("batch_id", batch_id)
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

async function findTransportById(id) {
  const { data, error } = await supabase
    .from("transports")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function deleteTransport(id) {
  const { error } = await supabase.from("transports").delete().eq("id", id);
  if (error) throw error;
  return { deleted: true };
}

module.exports = {
  createTransport,
  listTransports,
  listTransportsByBatch,
  findTransportById,
  deleteTransport
};
