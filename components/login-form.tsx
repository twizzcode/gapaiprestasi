"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

function safeCallbackURL(value: string | null) {
  const fallback = process.env.NEXT_PUBLIC_APP_URL ?? (process.env.NODE_ENV === "production" ? "https://app.gapaiprestasi.id" : "http://app.lvh.me:3000")

  if (!value) return fallback

  try {
    const url = new URL(value, window.location.origin)

    return url.origin === window.location.origin || url.hostname === "lvh.me" || url.hostname.endsWith(".lvh.me") || url.hostname.endsWith(".gapaiprestasi.id") ? url.toString() : fallback
  } catch {
    return fallback
  }
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackURL = safeCallbackURL(searchParams.get("callbackURL"))
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function sendOtp() {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/email-otp/send-verification-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, type: "sign-in" }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        setError(result?.message ?? result?.error ?? "Gagal mengirim kode")
        return
      }

      setSent(true)
    } catch {
      setError("Gagal mengirim kode")
    } finally {
      setLoading(false)
    }
  }

  async function verifyOtp() {
    setLoading(true)
    setError("")

    try {
      const { error } = await authClient.signIn.emailOtp(
        {
          email,
          otp,
          name: email.split("@")[0],
        },
        {
          onSuccess() {
            router.push(callbackURL)
            router.refresh()
          },
        }
      )

      if (error) {
        setError(error.message ?? "Kode salah atau kedaluwarsa")
        return
      }
    } catch {
      setError("Kode salah atau kedaluwarsa")
    } finally {
      setLoading(false)
    }
  }

  async function signInWithGoogle() {
    setLoading(true)
    setError("")

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      })

      if (error) {
        setError(error.message ?? "Gagal masuk dengan Google")
      }
    } catch {
      setError("Gagal masuk dengan Google")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Masuk ke Gapai Prestasi</CardTitle>
          <CardDescription>
            Masuk atau daftar memakai Google atau kode email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div>
            <FieldGroup>
              <Field>
                <Button variant="outline" type="button" onClick={() => void signInWithGoogle()} disabled={loading}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  Lanjut dengan Google
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Atau pakai email
              </FieldSeparator>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={loading || sent}
                  required
                />
              </Field>
              {sent ? (
                <Field>
                  <FieldLabel htmlFor="otp">Kode OTP</FieldLabel>
                  <InputOTP
                    id="otp"
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                    disabled={loading}
                    containerClassName="justify-center"
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  <FieldDescription>
                    Kode dikirim ke {email}. Cek inbox atau spam.
                  </FieldDescription>
                </Field>
              ) : null}
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Field>
                <Button type="button" onClick={() => void (sent ? verifyOtp() : sendOtp())} disabled={loading || (sent ? otp.length !== 6 : !email)}>
                  {loading ? "Memproses..." : sent ? "Masuk" : "Kirim kode"}
                </Button>
                {sent ? (
                  <Button variant="ghost" type="button" onClick={() => setSent(false)} disabled={loading}>
                    Ganti email
                  </Button>
                ) : null}
              </Field>
            </FieldGroup>
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        Dengan lanjut, kamu menyetujui ketentuan layanan dan kebijakan privasi.
      </FieldDescription>
    </div>
  )
}
