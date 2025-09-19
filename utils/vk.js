import fetch from "node-fetch";
import FormData from "form-data";

const VK_TOKEN = process.env.VK_GROUP_TOKEN;
const GROUP_ID = process.env.VK_GROUP_ID;

// Получение файла из Telegram
async function getTelegramFileLink(fileId) {
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const res = await fetch(`https://api.telegram.org/bot${tgToken}/getFile?file_id=${fileId}`);
  const data = await res.json();
  return `https://api.telegram.org/file/bot${tgToken}/${data.result.file_path}`;
}

// Загрузка фото в VK
async function uploadPhotoToVK(fileUrl) {
  const serverRes = await fetch(`https://api.vk.com/method/photos.getWallUploadServer?group_id=${GROUP_ID}&access_token=${VK_TOKEN}&v=5.199`);
  const { response } = await serverRes.json();

  const uploadUrl = response.upload_url;
  const form = new FormData();
  const fileRes = await fetch(fileUrl);
  const buffer = await fileRes.arrayBuffer();
  form.append("photo", Buffer.from(buffer), "photo.jpg");

  const uploaded = await fetch(uploadUrl, { method: "POST", body: form });
  const uploadedData = await uploaded.json();

  const saveRes = await fetch(`https://api.vk.com/method/photos.saveWallPhoto?group_id=${GROUP_ID}&photo=${uploadedData.photo}&server=${uploadedData.server}&hash=${uploadedData.hash}&access_token=${VK_TOKEN}&v=5.199`);
  const saveData = await saveRes.json();
  return `photo${saveData.response[0].owner_id}_${saveData.response[0].id}`;
}

// Загрузка видео в VK
async function uploadVideoToVK(fileUrl, title = "Видео из Telegram") {
  const serverRes = await fetch(`https://api.vk.com/method/video.save?group_id=${GROUP_ID}&name=${encodeURIComponent(title)}&access_token=${VK_TOKEN}&v=5.199`);
  const { response } = await serverRes.json();
  const uploadUrl = response.upload_url;

  const fileRes = await fetch(fileUrl);
  const buffer = await fileRes.arrayBuffer();
  const form = new FormData();
  form.append("video_file", Buffer.from(buffer), "video.mp4");

  await fetch(uploadUrl, { method: "POST", body: form });
  return `video${response.owner_id}_${response.video_id}`;
}

// Постинг в VK
export async function postToVK({ text, photos, videos }) {
  let attachments = [];

  if (photos && photos.length > 0) {
    for (const p of photos) {
      const link = await getTelegramFileLink(p);
      const vkPhoto = await uploadPhotoToVK(link);
      attachments.push(vkPhoto);
    }
  }

  if (videos && videos.length > 0) {
    for (const v of videos) {
      const link = await getTelegramFileLink(v);
      const vkVideo = await uploadVideoToVK(link);
      attachments.push(vkVideo);
    }
  }

  await fetch(`https://api.vk.com/method/wall.post?owner_id=-${GROUP_ID}&from_group=1&message=${encodeURIComponent(text)}&attachments=${attachments.join(",")}&access_token=${VK_TOKEN}&v=5.199`);
}