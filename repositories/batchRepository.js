const { supabase } = require("../database/supabaseClient");

async function createBatch({ lot_code, harvest_date }) {
  const { data, error } = await supabase
    .from("batches")
    .insert([{ lot_code, harvest_date }])
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

async function findBatchById(id) {
  const { data, error } = await supabase
    .from("batches")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data; // null si no existe
}

async function findBatchByLotCode(lot_code) {
  const { data, error } = await supabase
    .from("batches")
    .select("*")
    .eq("lot_code", lot_code)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function listBatches() {
  const { data, error } = await supabase
    .from("batches")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

async function updateBatch(id, { lot_code, harvest_date }) {
  const { data, error } = await supabase
    .from("batches")
    .update({ lot_code, harvest_date })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function deleteBatch(id) {
  const { error } = await supabase.from("batches").delete().eq("id", id);
  if (error) throw error;
  return { deleted: true };
}

module.exports = {
  createBatch,
  findBatchById,
  findBatchByLotCode,
  listBatches,
  updateBatch,
  deleteBatch
};
