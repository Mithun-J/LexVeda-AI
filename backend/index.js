const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { spawn } = require("child_process");
const path = require("path");

dotenv.config();

const authRoutes = require("./routes/auth");
const chatRoutes = require("./routes/chat.js");
const chat2Routes = require("./routes/chat2.js");
const mlRoutes = require("./routes/ml");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", chatRoutes);
app.use("/api", authRoutes);
app.use("/api", chat2Routes);
app.use("/api/ml", mlRoutes);

const PORT = process.env.PORT || 5000;

// ─── Auto-start Python InLegalBERT inference server ──────────────────────────
const ML_DIR = path.join(__dirname, "models");
let pythonProc = null;

function startPythonServer() {
    console.log("🚀 Starting InLegalBERT inference server (port 8001)…");

    pythonProc = spawn("python", ["-m", "uvicorn", "server:app", "--port", "8001", "--log-level", "warning"], {
        cwd: ML_DIR,
        stdio: ["ignore", "pipe", "pipe"],
        shell: true,
    });

    pythonProc.stdout.on("data", (d) => process.stdout.write(`[ML] ${d}`));
    pythonProc.stderr.on("data", (d) => {
        const msg = d.toString();
        // Only log real errors, not uvicorn startup info
        if (!msg.includes("INFO") && !msg.includes("Uvicorn") && !msg.includes("Started")) {
            process.stderr.write(`[ML] ${msg}`);
        }
    });

    pythonProc.on("close", (code) => {
        if (code !== 0 && code !== null) {
            console.warn(`⚠️  InLegalBERT server exited (code ${code}). Document analysis will return an error.`);
        }
    });

    pythonProc.on("error", (err) => {
        console.warn("⚠️  Could not start InLegalBERT server:", err.message);
        console.warn("   Make sure Python + uvicorn are installed: python -m pip install -r models/requirements.txt");
    });
}

// Gracefully kill Python process when Node exits
function shutdown() {
    if (pythonProc) {
        console.log("\n🛑 Shutting down InLegalBERT server…");
        pythonProc.kill();
    }
    process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// ─── Start everything ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`✅ Node server running on port ${PORT}`);
    startPythonServer();
});
