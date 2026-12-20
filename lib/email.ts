import { Resend } from "resend"

export async function sendOtpEmail(email: string, otp: string) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM!,
    to: email,
    subject: "Kode masuk Gapai Prestasi",
    html: `<p>Kode masuk kamu:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px">${otp}</p><p>Kode ini akan kedaluwarsa sebentar lagi.</p>`,
  })

  if (error) throw new Error(error.message)
}
