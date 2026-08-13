import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // API Health Endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "IMEDIN Monitoring Platform", version: "1.9" });
  });

  // Server-side Gemini AI Technical Assistant Endpoint
  app.post("/api/ai/diagnose", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is missing. Please configure it in AI Studio Secrets.",
        });
      }

      const { productName, serialNumber, errorDescription, actionType } = req.body;

      const ai = new GoogleGenAI({ apiKey });

      let systemPrompt = "";
      if (actionType === "summarize_service") {
        systemPrompt = `Anda adalah Asisten Teknis Senior purna-jual PT Inovasi Medik Indonesia (IMEDIN). Tugas Anda adalah membuat ringkasan Laporan Hasil Servis (Berita Acara / Service Report) yang profesional, terstruktur, dan siap ditandatangani untuk produk alat kesehatan IMEDIN.
Format jawaban harus Bahasa Indonesia profesional mencakup:
1. Ringkasan Kendala
2. Analisis Akar Masalah (Root Cause)
3. Tindakan Perbaikan Yang Telah Dilakukan
4. Rekomendasi Perawatan Pencegahan (Preventive Maintenance)`;
      } else {
        systemPrompt = `Anda adalah Pakar Layanan Purna Jual & Spesialis Troubleshooting Alat Kesehatan PT Inovasi Medik Indonesia (IMEDIN).
Produk IMEDIN mencakup: IMEDIN USG, Pocket Fetal Doppler, P28/P9 Examination Lamp, Accurate DWS/BWS, Pro Aneroid/Mobile Sphygmomanometer, Suction Unit, BPM Renjana/Madana, Patient Monitor, EKG (Bueno/Centro), Infantometer, Stadiometer, Ventilator Venti 3, Protezionic Biosafety Cabinet, IPAL/WTP System.
Tugas Anda adalah memberikan panduan langkah-demi-langkah pemecahan masalah (troubleshooting) untuk teknisi lapangan berdasarkan gejala kerusakan. Berikan instruksi yang aman, sesuai standar ISO 13485 dan Permenkes K3RS.`;
      }

      const userContent = `Produk: ${productName || "Alat Kesehatan IMEDIN"}\nSerial Number: ${serialNumber || "-"}\nDeskripsi Kerusakan/Gejala: ${errorDescription}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userContent,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
        },
      });

      res.json({
        success: true,
        result: response.text,
      });
    } catch (err: any) {
      console.error("Error in Gemini API call:", err);
      res.status(500).json({ error: err.message || "Gagal memproses dengan Gemini AI" });
    }
  });

  // Mock Endpoint for Scraper Manual Trigger
  app.post("/api/scraper/sync", (req, res) => {
    const { target } = req.body; // 'satusehat' | 'farmalkes'
    const now = new Date().toISOString();
    res.json({
      success: true,
      target,
      timestamp: now,
      message: `Proses sinkronisasi data master ${target === "satusehat" ? "SATUSEHAT Kemenkes" : "Farmalkes Kemenkes"} berhasil dijalankan.`,
      recordsUpdated: target === "satusehat" ? 142 : 38,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
