export const metadata = {
  title: 'Terms of Service | ECHOSnap',
}

export default function TermsOfServicePage() {
  return (
    <main style={{ maxWidth: 800, margin: '120px auto 80px', padding: '0 32px', color: 'var(--text-secondary)', minHeight: '60svh' }}>
      <h1 style={{ color: 'var(--text-primary)', fontSize: 32, marginBottom: 24, fontWeight: 700 }}>Terms of Service</h1>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, lineHeight: 1.6, fontSize: 15 }}>
        <p>Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>

        <section>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 12, marginTop: 24 }}>1. Acceptance of Terms</h2>
          <p>By accessing or using the ECHOSnap photobooth, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not use our service.</p>
        </section>

        <section>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 12, marginTop: 24 }}>2. Use of Service</h2>
          <p>ECHOSnap provides a web-based photobooth application for capturing and decorating images. You agree to use the service only for lawful purposes and in a way that does not infringe the rights of, restrict, or inhibit anyone else's use and enjoyment of the service.</p>
        </section>

        <section>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 12, marginTop: 24 }}>3. Intellectual Property</h2>
          <p>The pictures you take using ECHOSnap belong to you. We claim no ownership over the photos you generate. However, the themes, templates, filters, and software provided by ECHOSnap remain the property of ECHOSnap and its creators.</p>
        </section>

        <section>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 12, marginTop: 24 }}>4. Privacy & Data</h2>
          <p>We process your data strictly in accordance with our Privacy Policy. All image processing happens locally on your device, and no data is stored on our servers unless you explicitly opt to email the final output, in which case the data is discarded immediately after sending.</p>
        </section>

        <section>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 12, marginTop: 24 }}>5. Disclaimer of Warranties</h2>
          <p>The service is provided on an "AS IS" and "AS AVAILABLE" basis. ECHOSnap makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
        </section>
      </div>
    </main>
  )
}
