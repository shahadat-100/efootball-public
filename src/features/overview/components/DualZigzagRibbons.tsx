import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Player } from '@/features/players/types';

export interface ClubRank {
  id: string;
  image_url: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  theme_color?: string | null;
}

interface DualZigzagRibbonsProps {
  clubRanks?: ClubRank[];
  overallTop10?: { player: Player; points: number; rank: number }[];
  monthlyTop10?: { player: Player; points: number; rank: number }[];
}

interface RibbonItem {
  text: string;
  imageUrl?: string | null;
}

const DEFAULT_CLUB_RANKS: { title: string; rank: string }[] = [
  { title: 'CHAMPIONS TOURNAMENT', rank: 'OVERALL RANK - 1' },
  { title: 'SUPER LEAGUE CUP', rank: 'OVERALL RANK - 2' },
  { title: 'PREMIER DIVISION', rank: 'OVERALL RANK - 3' },
  { title: 'NATIONAL CHAMPIONSHIP', rank: 'OVERALL RANK - 5' },
  { title: 'WINTER TOURNAMENT', rank: 'OVERALL RANK - 10' },
  { title: 'ANNUAL CLUB CUP', rank: 'OVERALL RANK - 15' },
];

export const DualZigzagRibbons: React.FC<DualZigzagRibbonsProps> = ({
  clubRanks: propClubRanks,
}) => {
  const [fetchedClubRanks, setFetchedClubRanks] = useState<ClubRank[]>([]);

  // Fetch official Club Ranks from the database (matching Club Info section)
  useEffect(() => {
    if (propClubRanks && propClubRanks.length > 0) return;

    let isMounted = true;
    const loadClubRanks = async () => {
      try {
        const { data } = await supabase
          .from('club_ranks')
          .select('id, image_url, title, subtitle, description, theme_color')
          .order('created_at', { ascending: true });

        if (isMounted && data && data.length > 0) {
          setFetchedClubRanks(data);
        }
      } catch {
        // Fallback to default club ranks
      }
    };

    loadClubRanks();

    return () => {
      isMounted = false;
    };
  }, [propClubRanks]);

  const activeRanks = propClubRanks && propClubRanks.length > 0 ? propClubRanks : fetchedClubRanks;

  // Tape 1 (Red tape): Club identity, athletic motto & pride
  const tape1Items = useMemo(
    () => [
      'THE ENIGMATIC ELITE',
      'IN MYSTERY WE REIGN',
      'DOMINATE THE PITCH',
      'FORGED IN GLORY',
      'UNSTOPPABLE FORCE',
      'CHAMPIONS MENTALITY',
      'LEGENDS IN THE MAKING',
    ],
    []
  );

  // Tape 2 (Black tape): Tournament Ranks from Club Info section (Tournament Title & Rank in description)
  const tape2Items: RibbonItem[] = useMemo(() => {
    if (activeRanks.length > 0) {
      return activeRanks.map((rank) => {
        // Tournament Title is rank.title, Rank is in rank.description (e.g. "Overall Rank - 15")
        const rankLabel = rank.description ? `: ${rank.description.toUpperCase()}` : '';
        const subtitlePart = rank.subtitle ? ` (${rank.subtitle.toUpperCase()})` : '';
        return {
          text: `🏆 ${rank.title.toUpperCase()}${rankLabel}${subtitlePart}`,
          imageUrl: rank.image_url || '/images/club-logo.jpg',
        };
      });
    }

    return DEFAULT_CLUB_RANKS.map((r) => ({
      text: `🏆 ${r.title}: ${r.rank}`,
      imageUrl: '/images/club-logo.jpg',
    }));
  }, [activeRanks]);

  return (
    <div
      className="marquee-zigzag-stage select-none"
      aria-label="Club ticker tape"
    >
      {/* Tape 1: Crimson Red Tape with White Border Lines (Angled -1.9deg, scrolls left) */}
      <div className="marquee-zigzag-tape marquee-zigzag-tape--red py-1.5 sm:py-2.5 font-black uppercase text-sm sm:text-lg md:text-xl tracking-wider">
        <div className="animate-zigzag-left">
          {/* Run 1 */}
          <span className="marquee-zigzag-run">
            {tape1Items.map((item, idx) => (
              <span key={`t1-a-${idx}`} className="marquee-zigzag-item">
                <span>{item}</span>
                <img
                  src="/images/club-logo.jpg"
                  alt=""
                  aria-hidden
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full object-cover border-[1.5px] border-white/95 shadow-[0_2px_6px_rgba(0,0,0,0.5)] ml-3 sm:ml-4 inline-block shrink-0 select-none pointer-events-none"
                />
              </span>
            ))}
          </span>
          {/* Run 2 (Duplicate for seamless loop) */}
          <span className="marquee-zigzag-run" aria-hidden="true">
            {tape1Items.map((item, idx) => (
              <span key={`t1-b-${idx}`} className="marquee-zigzag-item">
                <span>{item}</span>
                <img
                  src="/images/club-logo.jpg"
                  alt=""
                  aria-hidden
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full object-cover border-[1.5px] border-white/95 shadow-[0_2px_6px_rgba(0,0,0,0.5)] ml-3 sm:ml-4 inline-block shrink-0 select-none pointer-events-none"
                />
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* Tape 2: Jet Black Tape with Crimson Red Border Lines (Angled +1.6deg, scrolls right) - Shows CLUB RANKS */}
      <div className="marquee-zigzag-tape marquee-zigzag-tape--black py-1.5 sm:py-2.5 font-black uppercase text-sm sm:text-lg md:text-xl tracking-wider">
        <div className="animate-zigzag-right">
          {/* Run 1 */}
          <span className="marquee-zigzag-run">
            {tape2Items.map((item, idx) => (
              <span key={`t2-a-${idx}`} className="marquee-zigzag-item">
                <span>{item.text}</span>
                <img
                  src={item.imageUrl || '/images/club-logo.jpg'}
                  alt=""
                  aria-hidden
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full object-cover border-[1.5px] border-amber-400/90 shadow-[0_2px_8px_rgba(0,0,0,0.9)] ml-3 sm:ml-4 inline-block shrink-0 select-none pointer-events-none"
                />
              </span>
            ))}
          </span>
          {/* Run 2 (Duplicate for seamless loop) */}
          <span className="marquee-zigzag-run" aria-hidden="true">
            {tape2Items.map((item, idx) => (
              <span key={`t2-b-${idx}`} className="marquee-zigzag-item">
                <span>{item.text}</span>
                <img
                  src={item.imageUrl || '/images/club-logo.jpg'}
                  alt=""
                  aria-hidden
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full object-cover border-[1.5px] border-amber-400/90 shadow-[0_2px_8px_rgba(0,0,0,0.9)] ml-3 sm:ml-4 inline-block shrink-0 select-none pointer-events-none"
                />
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
};
