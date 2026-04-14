const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const OpenAI = require("openai");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const rawApiKey = process.env.OPENAI_API_KEY || "";
const apiKey = rawApiKey.replace(/^Bearer\s+/i, "").trim();
const baseURL = process.env.OPENAI_BASE_URL || "https://open.bigmodel.cn/api/paas/v4";
const model = process.env.OPENAI_MODEL || "glm-4-flash";

if (!apiKey) {
  console.warn("Missing OPENAI_API_KEY. Please configure .env file.");
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }
    if (!apiKey) {
      return res.status(500).json({ error: "Server missing OPENAI_API_KEY" });
    }

    const client = new OpenAI({
      apiKey,
      baseURL
    });

    const messages = [
      {
        role: "system",
        content: "你是一个专业、简洁、友好的中文 AI 助手。"
      },
      ...history,
      { role: "user", content: message }
    ];

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.7,
      messages
    });

    const reply = completion.choices?.[0]?.message?.content || "抱歉，我暂时没有生成内容。";
    return res.json({ reply, model });
  } catch (error) {
    const status = error?.status || 500;
    const details = error?.error?.message || error?.message || "Unknown server error";
    return res.status(status).json({ error: details });
  }
});

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
