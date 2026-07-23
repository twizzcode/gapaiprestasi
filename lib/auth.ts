import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { emailOTP } from "better-auth/plugins"

import { db } from "@/db"
import { sendOtpEmail } from "@/lib/email"

const isHttps = process.env.BETTER_AUTH_URL?.startsWith("https://") ?? false
const cookieDomain = process.env.BETTER_AUTH_COOKIE_DOMAIN ?? ".lvh.me"

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  trustedOrigins: [
    "http://localhost:3000",
    "http://lvh.me:3000",
    "http://app.lvh.me:3000",
    "http://admin.lvh.me:3000",
    "https://gerbangprestasi.my.id",
    "https://app.gerbangprestasi.my.id",
    "https://admin.gerbangprestasi.my.id",
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
      },
    },
  },
  advanced: {
    useSecureCookies: isHttps,
    crossSubDomainCookies: {
      enabled: true,
      domain: cookieDomain,
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await sendOtpEmail(email, otp)
      },
    }),
  ],
})
