import React from 'react';

const TrustBadges = () => {
  const message = "Enjoy 40% OFF on Delivery Charges during our sale – reduced from Rs. 250 to just Rs. 150!";

  // Repeat enough times for a seamless marquee loop
  const items = Array(12).fill(message);

  return (
    <div className="w-full border-b border-[#98C7DC] py-2.5 sm:py-4 overflow-hidden select-none" style={{ backgroundColor: '#BFE3FD' }}>
      <style>{`
        @keyframes marqueeTrust {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-trust-marquee {
          display: flex;
          width: max-content;
          animation: marqueeTrust 30s linear infinite;
        }
        .animate-trust-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="animate-trust-marquee">
        {items.map((text, index) => (
          <span
            key={index}
            className="flex-shrink-0 px-8 sm:px-12 text-black font-bold text-[10px] sm:text-xs lg:text-sm uppercase tracking-wide whitespace-nowrap"
          >
            {text}
            <span className="mx-6 sm:mx-10 text-[#5AABCF] font-black">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default TrustBadges;
