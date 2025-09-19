import fetch from "node-fetch";
import { handleTelegramMessage } from "../utils/telegram.js";
import { postToVK } from "../utils/vk.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  try {
    const body = req.body;
    if (!body.message && !body.channel_post) {
      return res.status(200).send("No message");
    }

    const msg = body.message || body.channel_post;
    const parsed = await handleTelegramMessage(msg);

    if (parsed) {
      await postToVK(parsed);
    }

    return res.status(200).send("OK");
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).send("Server error");
  }
}