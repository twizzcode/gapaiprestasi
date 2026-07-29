import "server-only"

import { S3Client } from "@aws-sdk/client-s3"

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

export const r2Bucket = process.env.R2_BUCKET!
export const r2PublicUrl = process.env.R2_PUBLIC_URL!

export function r2FileUrl(key: string) {
  return `${r2PublicUrl.replace(/\/$/, "")}/${key}`
}
