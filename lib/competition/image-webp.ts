export async function imageToWebp(file: File, quality = 0.82) {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement("canvas")
  canvas.width = bitmap.width
  canvas.height = bitmap.height

  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas context unavailable")

  context.drawImage(bitmap, 0, 0)
  bitmap.close()

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => value ? resolve(value) : reject(new Error("WebP conversion failed")), "image/webp", quality)
  })

  return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" })
}

export async function imagesToWebp(files: File[], quality?: number) {
  return Promise.all(files.map((file) => imageToWebp(file, quality)))
}
