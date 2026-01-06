const { supabase } = require("../database/supabaseClient");

async function createProcessing({ batch_id, washed, packed, quality_grade, notes }) {
  const { data, error } = await supabase
    .from("processings")
    .insert([{ batch_id, washed, packed, quality_grade, notes: notes ?? null }])
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

async function listProcessings() {
  const { data, error } = await supabase
    .from("processings")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

async function listProcessingsByBatch(batch_id) {
  const { data, error } = await supabase
    .from("processings")
    .select("*")
    .eq("batch_id", batch_id)
    .order("id", { ascending: false });

  if (error) throw error;
  return data;
}

async function findProcessingById(id) {
  const { data, error } = await supabase
    .from("processings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function deleteProcessing(id) {
  const { error } = await supabase.from("processings").delete().eq("id", id);
  if (error) throw error;
  return { deleted: true };
}

module.exports = {
  createProcessing,
  listProcessings,
  listProcessingsByBatch,
  findProcessingById,
  deleteProcessing
};
