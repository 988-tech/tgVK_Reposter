export async function handleTelegramMessage(msg) {
  if (!msg) return null;

  const text = msg.text || msg.caption || "";
  let photos = [];
  let videos = [];

  // Если фото (одно или альбом)
  if (msg.photo) {
    const largestPhoto = msg.photo[msg.photo.length - 1];
    photos.push(largestPhoto.file_id);
  }

  // Если альбом (media_group_id)
  if (msg.media_group_id && msg.photo) {
    photos = msg.photo.map(p => p.file_id);
  }

  // Если видео
  if (msg.video) {
    videos.push(msg.video.file_id);
  }

  return { text, photos, videos };
}