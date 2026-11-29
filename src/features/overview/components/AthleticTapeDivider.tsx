export function AthleticTapeDivider() {
  const units = [1, 2, 3, 4, 5, 6];

  return (
    <div
      className="relative z-20 select-none pointer-events-none -mt-4 sm:-mt-5 -mb-4 sm:-mb-5 overflow-hidden"
      style={{
        width: '100vw',
        marginLeft: 'calc(-50vw + 50%)',
        marginRight: 'calc(-50vw + 50%)',
      }}
      aria-hidden="true"
    >
      {/* 
        Nike-Style Vintage Off-White Industrial Athletic Paper Tape
        Features:
        - Off-white / light kraft tape background (#ecece8)
        - Top & bottom dashed industrial stitching borders
        - Monospace typewriter word (ENIGMATIC)
        - Authentic handwritten marker script (REIGN)
        - Dashed ticket metadata box (IN MYSTERY • • • WE REIGN / OFFICIAL FOOTBALL CLUB)
        - High-contrast printed club emblem
      */}
      <div className="w-full bg-[#ebebe7] border-y-2 border-dashed border-black/65 shadow-[0_12px_30px_rgba(0,0,0,0.85)] py-2 sm:py-2.5">
        <div className="w-full overflow-hidden whitespace-nowrap flex items-center justify-around gap-6 sm:gap-10 px-4 text-black">
          {units.map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 sm:gap-6 shrink-0">
              {/* 1. Typewriter Monospace Brand (Like "GIVE") */}
              <span className="font-mono font-black text-black text-xs sm:text-sm tracking-[0.25em] uppercase">
                ENIGMATIC
              </span>

              {/* 2. Handwritten Marker Athletic Script (Like "SPORT") */}
              <span 
                className="text-black font-extrabold text-lg sm:text-2xl tracking-wide -rotate-3 select-none"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                REIGN
              </span>

              {/* 3. Dashed Ticket Metadata Box (Like "HOLIDAY • • • 2026 / GIFTING COLLECTION") */}
              <div className="border-x-2 border-dashed border-black/60 px-3 sm:px-4 py-0.5 flex flex-col justify-center text-center font-mono text-[9px] sm:text-[10px] text-black font-bold uppercase tracking-wider leading-tight">
                <span>IN MYSTERY • • • WE REIGN</span>
                <span className="text-black/75 text-[8px] sm:text-[9px]">OFFICIAL FOOTBALL CLUB</span>
              </div>

              {/* 4. Club Crest / Logo (High contrast print style) */}
              <div className="flex items-center justify-center shrink-0">
                <img
                  src="/images/club-logo.jpg"
                  alt=""
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-black/80 object-cover shadow-sm contrast-125 brightness-95"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
