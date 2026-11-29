export function AthleticTapeDivider() {
  const units = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      className="relative z-20 select-none pointer-events-none -mt-2 sm:-mt-2.5 -mb-2 sm:-mb-2.5 overflow-hidden"
      style={{
        width: '100vw',
        marginLeft: 'calc(-50vw + 50%)',
        marginRight: 'calc(-50vw + 50%)',
      }}
      aria-hidden="true"
    >
      {/* 
        Nike-Style Ultra-Thin Industrial Athletic Paper Tape (Compact Half-Height)
        Features:
        - Off-white vintage paper tape background (#ecece8)
        - Thin dashed border-y stitching
        - "THE ENIGMATIC ELITE" in crisp monospace typewriter style
        - Compact marker script "REIGN"
        - Micro dashed ticket metadata box
        - Micro club crest
      */}
      <div className="w-full bg-[#ebebe7] border-y border-dashed border-black/70 shadow-[0_6px_20px_rgba(0,0,0,0.7)] py-0.5 sm:py-1">
        <div className="w-full overflow-hidden whitespace-nowrap flex items-center justify-around gap-4 sm:gap-7 px-3 text-black">
          {units.map((_, idx) => (
            <div key={idx} className="flex items-center gap-3 sm:gap-4 shrink-0">
              {/* 1. Typewriter Monospace: Full Club Title */}
              <span className="font-mono font-black text-black text-[9px] sm:text-[11px] tracking-[0.18em] uppercase">
                THE ENIGMATIC ELITE
              </span>

              {/* 2. Handwritten Marker Script */}
              <span 
                className="text-black font-extrabold text-sm sm:text-base tracking-wide -rotate-2 select-none"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                REIGN
              </span>

              {/* 3. Compact Dashed Ticket Metadata Box */}
              <div className="border-x border-dashed border-black/60 px-2 sm:px-2.5 py-0 flex flex-col justify-center text-center font-mono text-[7px] sm:text-[8px] text-black font-bold uppercase tracking-wider leading-tight">
                <span>IN MYSTERY • • • WE REIGN</span>
                <span className="text-black/75 text-[6.5px] sm:text-[7.5px]">OFFICIAL CLUB</span>
              </div>

              {/* 4. Club Crest / Logo */}
              <div className="flex items-center justify-center shrink-0">
                <img
                  src="/images/club-logo.jpg"
                  alt=""
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-black/80 object-cover shadow-xs contrast-125 brightness-95"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
