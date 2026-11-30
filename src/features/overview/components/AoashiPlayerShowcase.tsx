import React, { useState, useMemo } from 'react';
import { Player, PlayerSeasonStat } from '@/features/players/types';
import { PlayerMonthlyStat, PlayerWeeklyStat } from '@/store/footballStore';
import { ChevronLeft, ChevronRight, Award, Flame, Target, Trophy, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AoashiPlayerShowcaseProps {
  players: Player[];
  playerSeasonStats: PlayerSeasonStat[];
  playerWeeklyStats?: PlayerWeeklyStat[];
  playerMonthlyStats?: PlayerMonthlyStat[];
  overallTop10?: { player: Player; points: number; rank: number }[];
}

const FALLBACK_IMAGE = '/images/player-fallback.png';

export const AoashiPlayerShowcase: React.FC<AoashiPlayerShowcaseProps> = ({
  players,
  playerSeasonStats,
}) => {
  // Aggregate career stats per player
  const playerStatsMap = useMemo(() => {
    const map = new Map<string, {
      appearances: number;
      goals: number;
      wins: number;
      losses: number;
      draws: number;
      motmCount: number;
      cleansheets: number;
      points: number;
    }>();

    playerSeasonStats.forEach(stat => {
      const current = map.get(stat.playerId) || {
        appearances: 0,
        goals: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        motmCount: 0,
        cleansheets: 0,
        points: 0,
      };

      current.appearances += stat.appearances || 0;
      current.goals += stat.goals || 0;
      current.wins += stat.wins || 0;
      current.losses += stat.losses || 0;
      current.draws += stat.draws || 0;
      current.motmCount += stat.motmCount || 0;
      current.cleansheets += stat.cleansheets || 0;

      // PTS formula
      current.points +=
        (stat.wins * 10) +
        (stat.draws * 5) -
        (stat.losses * 3) +
        (stat.goals || 0) -
        (stat.goalsConceded || 0) +
        ((stat.motmCount || 0) * 4) +
        (stat.hattricks || 0);

      map.set(stat.playerId, current);
    });

    return map;
  }, [playerSeasonStats]);

  // Determine top 15 overall players
  const top15List = useMemo(() => {
    const list = players.map(player => {
      const stats = playerStatsMap.get(player.id) || {
        appearances: 0,
        goals: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        motmCount: 0,
        cleansheets: 0,
        points: 0,
      };
      return { player, stats };
    });

    list.sort((a, b) => {
      if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
      if (b.stats.goals !== a.stats.goals) return b.stats.goals - a.stats.goals;
      return b.stats.appearances - a.stats.appearances;
    });

    return list.slice(0, 15);
  }, [players, playerStatsMap]);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  if (top15List.length === 0) return null;

  const activeEntry = top15List[selectedIndex] || top15List[0];
  const activePlayer = activeEntry.player;
  const activeStats = activeEntry.stats;

  const winRate =
    activeStats.appearances > 0
      ? Math.round((activeStats.wins / activeStats.appearances) * 100)
      : 0;

  const handlePrev = () => {
    setSelectedIndex(prev => (prev === 0 ? top15List.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex(prev => (prev === top15List.length - 1 ? 0 : prev + 1));
  };

  const customTag = activePlayer.customTags?.[0] || activePlayer.customStringTags?.[0] || 'First Team';

  // Format player name nicely into 2 lines
  const nameParts = activePlayer.name.trim().split(/\s+/);
  const firstName = nameParts.length > 2 ? nameParts.slice(0, 2).join(' ') : nameParts[0];
  const lastName = nameParts.length > 2 ? nameParts.slice(2).join(' ') : nameParts.slice(1).join(' ');

  return (
    <section className="relative w-full my-8 sm:my-14 overflow-hidden rounded-none border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] select-none">
      {/* ═══ Section Background (secondsec.svg) ═══ */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/images/secondsec.svg"
          alt=""
          aria-hidden
          className="w-full h-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/85" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_40%,_rgba(188,1,0,0.18),_transparent_60%)]" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-10 pt-6 sm:pt-8 pb-0">
        {/* ═══ Header Title Bar: Clean // ELITE ROSTER ═══ */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 sm:pb-5 border-b border-white/10 mb-5 sm:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
              <span className="font-sans text-[11px] uppercase tracking-[0.28em] text-red-500 font-extrabold">
                OFFICIAL SQUAD DOSSIER
              </span>
            </div>
            <h2 className="font-['Bebas_Neue',_sans-serif] text-3xl sm:text-5xl text-white tracking-widest uppercase leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              <span className="text-red-600">//</span> ELITE ROSTER
            </h2>
          </div>

          <div className="flex items-center gap-2 text-white/50 text-xs font-mono tracking-widest uppercase">
            <span>RANK #01 - #{top15List.length.toString().padStart(2, '0')}</span>
            <span>·</span>
            <span className="text-amber-400 font-semibold">TOP 15 OVERALL</span>
          </div>
        </div>

        {/* ═══ Main Showcase Flex: Left Grid | Center Cutout | Right Stat Card ═══ */}
        <div className="relative flex flex-col lg:flex-row items-center lg:items-end justify-between w-full min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] overflow-visible pb-1 sm:pb-2">
          
          {/* ─── Column 1: Left 15-Player Thumbnail Grid (Shifted Right Inward, No Clipping) ─── */}
          <div className="w-full lg:w-auto lg:self-start lg:pt-1 lg:pl-3 xl:pl-6 flex flex-col z-20 shrink-0 p-1">
            <div className="flex items-center justify-between pb-2 text-xs uppercase tracking-widest text-white/60 font-semibold border-b border-white/10 mb-3 w-full max-w-[310px] sm:max-w-[340px]">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Sparkles className="w-3 h-3 text-amber-400" />
                CHOOSE A PLAYER
              </span>
              <span className="text-[10px] font-mono text-red-400">
                {selectedIndex + 1} / {top15List.length}
              </span>
            </div>

            {/* 4 Columns Grid: 3 rows of 4 + 1 row of 3 = 15 total */}
            <div className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full max-w-[310px] sm:max-w-[340px] p-1">
              {top15List.map((entry, idx) => {
                const isSelected = idx === selectedIndex;
                const p = entry.player;
                const imgSrc = p.profileImageUrl || p.coverImageUrl || FALLBACK_IMAGE;

                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedIndex(idx)}
                    type="button"
                    className={`group relative aspect-square rounded-none overflow-hidden transition-all duration-200 focus:outline-none ${
                      isSelected
                        ? 'border-2 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.85)] scale-105 z-20'
                        : 'border border-white/15 hover:border-white/50 bg-black/40 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {/* Background thumbnail image */}
                    <img
                      src={imgSrc}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

                    {/* Rank Indicator Badge */}
                    <div
                      className={`absolute top-1 left-1 px-1 py-0.5 rounded-none text-[8px] font-mono font-bold leading-none ${
                        idx === 0
                          ? 'bg-amber-500 text-black'
                          : idx === 1
                          ? 'bg-slate-300 text-black'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-black/80 text-white/90 border border-white/20'
                      }`}
                    >
                      #{idx + 1}
                    </div>

                    {/* Player Name at bottom */}
                    <div className="absolute inset-x-0 bottom-0 p-0.5 text-center pointer-events-none">
                      <p className="text-[9px] font-sans font-bold text-white truncate leading-tight drop-shadow">
                        {p.name.split(' ')[0]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ─── Column 2: Center Player Cutout (Name Behind Head in Anime Typography) ─── */}
          <div className="relative flex-1 self-stretch flex flex-col justify-end items-center overflow-visible z-10 min-h-[460px] sm:min-h-[540px] lg:min-h-[660px]">
            
            {/* Background Big Watermark (First Name) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
              <span className="font-['Doctor_Glitch',_'Oswald',_sans-serif] text-7xl sm:text-9xl lg:text-[130px] text-white/[0.03] uppercase tracking-wider scale-110 leading-none text-center">
                {activePlayer.name.split(' ')[0]}
              </span>
            </div>

            {/* Dynamic Player Name & Number: Styled in 'Doctor Glitch' - Positioned to the Right Outside Player Head */}
            <div className="absolute top-4 sm:top-8 right-2 sm:right-6 lg:right-4 z-0 pointer-events-none text-right max-w-[280px] sm:max-w-[340px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`name-anim-${activePlayer.id}`}
                  initial={{ opacity: 0, x: 25, y: -10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="flex flex-col items-end text-right"
                >
                  <span className="block font-['Doctor_Glitch',_'Oswald',_sans-serif] text-3xl sm:text-4xl lg:text-5xl text-white tracking-widest uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,1)] leading-[1.05] select-none break-words">
                    {firstName}
                  </span>
                  {lastName && (
                    <span className="block font-['Doctor_Glitch',_'Oswald',_sans-serif] text-2xl sm:text-3xl lg:text-4xl text-white/90 tracking-widest uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,1)] leading-[1.05] select-none mt-1 break-words">
                      {lastName}
                    </span>
                  )}
                  <span className="inline-block font-mono text-[11px] sm:text-xs text-amber-400 font-bold tracking-[0.28em] uppercase drop-shadow mt-2 px-2.5 py-0.5 bg-black/60 border border-amber-400/30">
                    JERSEY NO. {activePlayer.jerseyNumber || '10'}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Player Cutout: Rising from exact bottom edge in front (z-10) */}
            <div className="relative z-10 w-full max-w-[460px] sm:max-w-[560px] lg:max-w-[660px] h-[480px] sm:h-[580px] lg:h-[660px] flex items-end justify-center pointer-events-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`img-anim-${activePlayer.id}`}
                  initial={{ opacity: 0, y: 70, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 35, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="w-full h-full flex items-end justify-center"
                >
                  <img
                    src={activePlayer.profileImageUrl || activePlayer.coverImageUrl || FALLBACK_IMAGE}
                    alt={activePlayer.name}
                    className="w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,1)] filter contrast-110 brightness-105"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ─── Column 3: Right Side Clean Aoashi Style Stat Card (Shifted Left Inward) ─── */}
          <div className="w-full lg:w-[380px] xl:w-[420px] lg:pr-3 xl:pr-6 flex flex-col justify-end pb-6 sm:pb-8 z-20 shrink-0">
            <AnimatePresence mode="wait">
              <motion.div 
                key={`card-anim-${activePlayer.id}`}
                initial={{ opacity: 0, x: 45 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 25 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                className="relative bg-white text-slate-900 rounded-none p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)] border border-slate-300 w-full"
              >
                {/* Top Accent Bar */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-300 mb-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 bg-yellow-400 text-black font-extrabold text-[9px] tracking-wider uppercase rounded-none">
                        RANK #{selectedIndex + 1}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
                        OVERALL LEADERBOARD
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-950 uppercase tracking-tight mt-1 font-['Montserrat',_sans-serif]">
                      {activePlayer.name}
                    </h3>
                  </div>

                  {activePlayer.jerseyNumber && (
                    <div className="px-2.5 h-10 rounded-none bg-slate-950 text-white flex flex-col items-center justify-center font-['Bebas_Neue'] text-xl font-bold leading-none shadow-sm shrink-0">
                      <span className="text-[7.5px] font-sans text-slate-400 tracking-wider">JERSEY NO.</span>
                      {activePlayer.jerseyNumber}
                    </div>
                  )}
                </div>

                {/* Player Bio */}
                <div className="mb-4">
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-3 font-medium">
                    {activePlayer.aboutMe ||
                      `${activePlayer.name} is a key pillar of the club squad, ranked among the Top 15 players with exceptional consistency and leadership on the pitch.`}
                  </p>
                </div>

                {/* Clean Key-Value Information Strip */}
                <div className="space-y-2 mb-5 text-xs border-y border-slate-200 py-3">
                  {/* Status / Tag */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                      STATUS
                    </span>
                    <span className="font-bold text-slate-900">
                      {customTag}
                    </span>
                  </div>

                  {/* Win Rate */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                      WIN RATE
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      {winRate}% ({activeStats.wins}W / {activeStats.appearances}M)
                    </span>
                  </div>
                </div>

                {/* Compact 4-Box Performance Metrics */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-none bg-slate-100 border border-slate-200 mb-4">
                  <div className="p-1.5 rounded-none bg-white shadow-sm flex items-center gap-2">
                    <Flame className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-semibold block leading-tight">PTS</span>
                      <span className="font-['Bebas_Neue'] text-base text-slate-900 font-bold leading-none">
                        {activeStats.points}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 rounded-none bg-white shadow-sm flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-semibold block leading-tight">GOALS</span>
                      <span className="font-['Bebas_Neue'] text-base text-slate-900 font-bold leading-none">
                        {activeStats.goals}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 rounded-none bg-white shadow-sm flex items-center gap-2">
                    <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-semibold block leading-tight">MATCHES</span>
                      <span className="font-['Bebas_Neue'] text-base text-slate-900 font-bold leading-none">
                        {activeStats.appearances}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 rounded-none bg-white shadow-sm flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-semibold block leading-tight">MOTM</span>
                      <span className="font-['Bebas_Neue'] text-base text-slate-900 font-bold leading-none">
                        {activeStats.motmCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Nav Slider Controls (< > buttons) */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-mono text-slate-500 font-semibold uppercase tracking-wider">
                    SLIDE TO SWITCH
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handlePrev}
                      type="button"
                      aria-label="Previous Player"
                      className="w-8 h-8 rounded-full border border-slate-300 text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNext}
                      type="button"
                      aria-label="Next Player"
                      className="w-8 h-8 rounded-full border border-slate-300 text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center shadow-sm"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
};
