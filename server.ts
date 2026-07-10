import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbxy_P_-hgklIOjVgPZnUQgfhnasXHf-Rp47mLiQuIpSBDTztNl1pymWAKMEOnZ2voEj/exec";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON and Text/Plain body parsers
  app.use(express.json());
  app.use(express.text({ type: "*/*" }));

  // API Route to proxy GET/POST to Google Sheets to avoid CORS, iframe sandboxing, and multiple account redirect issues
  app.all("/api/sheets", async (req, res) => {
    try {
      const { method, query } = req;
      
      // Construct Google Apps Script Web App URL
      let targetUrl = SHEETS_API_URL;
      if (method === "GET") {
        const queryString = new URLSearchParams(query as any).toString();
        if (queryString) {
          targetUrl += `?${queryString}`;
        } else {
          targetUrl += "?action=get";
        }
      }

      console.log(`[Proxy] ${method} request to Google Sheets: ${targetUrl}`);

      const headers: Record<string, string> = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      };

      let options: RequestInit = {
        method,
        headers,
        redirect: "follow" // Node.js fetch will follow the 302 redirects automatically
      };

      if (method === "POST") {
        headers["Content-Type"] = "application/json";
        // The body from client should be sent as JSON string
        let requestBody = req.body;
        if (typeof requestBody !== "string") {
          requestBody = JSON.stringify(requestBody);
        }
        options.body = requestBody;
      }

      const response = await fetch(targetUrl, options);
      const responseText = await response.text();

      console.log(`[Proxy] Response status from Google Sheets: ${response.status}`);
      
      // Try to parse as JSON, otherwise send as plain text
      try {
        const json = JSON.parse(responseText);
        res.status(response.status).json(json);
      } catch {
        res.status(response.status).send(responseText);
      }
    } catch (error: any) {
      console.error("[Proxy] Error routing request to Google Sheets:", error);
      res.status(500).json({ error: true, message: error.message });
    }
  });

  // Serve static assets or use Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} (Node: ${process.version})`);
  });
}

startServer();
