const { supabase } = require("../database/supabaseClient");

async function getTraceByBatchId(batchId) {
  // 1) batch
  const { data: batch, error: e1 } = await supabase
    .from("batches")
    .select("*")
    .eq("id", batchId)
    .maybeSingle();
  if (e1) throw e1;

  // 2) processings
  const { data: processings, error: e2 } = await supabase
    .from("processings")
    .select("*")
    .eq("batch_id", batchId)
    .order("id", { ascending: false });
  if (e2) throw e2;

  // 3) transports
  const { data: transports, error: e3 } = await supabase
    .from("transports")
    .select("*")
    .eq("batch_id", batchId)
    .order("id", { ascending: false });
  if (e3) throw e3;

  return { batch, processings, transports };
}

module.exports = { getTraceByBatchId };
