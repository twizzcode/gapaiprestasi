import { createAuthClient } from "better-auth/react"
import { emailOTPClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? (process.env.NODE_ENV === "production" ? "https://gapaiprestasi.id" : "http://lvh.me:3000"),
  fetchOptions: {
    credentials: "include",
  },
  plugins: [emailOTPClient()],
})
