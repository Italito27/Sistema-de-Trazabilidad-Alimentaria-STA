require("dotenv").config();
const express = require("express");
const path = require("path");
const batchController = require("./controllers/batchController");
const processingController = require("./controllers/processingController");
const transportController = require("./controllers/transportController");

const app = express();
app.use(express.json());

app.get("/health", (req, res) =>
  res.json({ ok: true, service: "STA Mangos (Supabase)" })
);
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/batches", batchController);
app.use("/api/processings", processingController);
app.use("/api/transports", transportController);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
const traceController = require("./controllers/traceController");
app.use("/api/batches", traceController);