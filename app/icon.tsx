import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          borderRadius: 8,
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#e8a020"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: '80%', height: '80%' }}
        >
          {/* Camera body */}
          <rect x="2" y="7" width="20" height="14" rx="3" ry="3" />
          {/* Lens */}
          <circle cx="12" cy="14" r="4" />
          {/* Viewfinder bump */}
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          {/* Flash dot */}
          <circle cx="18" cy="10" r="1" fill="#e8a020" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
