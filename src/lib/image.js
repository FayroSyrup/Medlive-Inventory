// shrinks a photo in the browser so it uploads fast and stays under the size limit
export async function resizeImage(fileOrBlob, maxSide = 1600, quality = 0.82) {
  const bmp = await createImageBitmap(fileOrBlob);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read the image"))), "image/jpeg", quality)
  );
}