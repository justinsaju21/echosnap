import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

// Manual in-memory rate limiting (IP -> timestamps array)
const rateLimitMap = new Map<string, number[]>()
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000 // 1 hour
const MAX_EMAILS_PER_WINDOW = 3

function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  })
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown'
    const now = Date.now()
    
    // Clean up old entries and check rate limit
    let timestamps = rateLimitMap.get(ip) || []
    timestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS)
    
    if (timestamps.length >= MAX_EMAILS_PER_WINDOW) {
      return NextResponse.json(
        { success: false, error: "Too many emails sent. Please try again later." },
        { status: 429 }
      )
    }
    
    timestamps.push(now)
    rateLimitMap.set(ip, timestamps)


    const { email, image, format } = await req.json()

    if (!email || !image) {
      return NextResponse.json({ success: false, error: 'Email and image are required' }, { status: 400 })
    }

    const transporter = getTransporter()

    const mailOptions = {
      from: `"ECHOSnap" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Your ECHOSnap Photobooth Strip! 📸',
      html: `
        <div style="font-family: sans-serif; text-align: center; color: #333;">
          <h2>Here is your photobooth strip!</h2>
          <p>Thanks for using ECHOSnap.</p>
          <img src="cid:photostrip" alt="Photobooth Strip" style="max-width: 100%; border-radius: 8px;" />
        </div>
      `,
      attachments: [
        {
          filename: `echosnap-strip.${format || 'png'}`,
          content: image.split('base64,')[1],
          encoding: 'base64',
          cid: 'photostrip'
        }
      ]
    }

    await transporter.sendMail(mailOptions)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Failed to send email:', err)
    const message = err instanceof Error ? err.message : 'Failed to send email'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
