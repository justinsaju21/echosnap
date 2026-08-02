"use client";

interface AdBannerProps {
    slot?: string;
    className?: string;
}

export function AdBanner({ slot = "header", className = "" }: AdBannerProps) {
    return (
        <div
            className={`w-full max-w-4xl mx-auto my-8 ${className}`}
            data-ad-slot={slot}
        >
            <div className="rounded-xl p-4 text-center min-h-[90px] flex items-center justify-center border border-white/10 bg-black/20 backdrop-blur-sm">
                <div className="text-white/50 text-sm">
                    <p className="opacity-50">Ad Space - {slot}</p>
                </div>
            </div>
        </div>
    );
}
