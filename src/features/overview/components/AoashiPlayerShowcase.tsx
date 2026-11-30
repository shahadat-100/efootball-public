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

  return (
    <section className="relative w-full my-6 sm:my-10 overflow-hidden select-none">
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* ═══ Header Title Bar: Clean // ELITE ROSTER ═══ */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 sm:pb-6 border-b border-white/10 mb-6 sm:mb-8">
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

        {/* ═══ Main Showcase Grid (3 Columns: Left Grid | Center Cutout | Right Stat Card) ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          
          {/* ─── Column 1: Left 15-Player Thumbnail Grid (Sharp Straight Squares, Compact Size) ─── */}
          <div className="lg:col-span-4 flex flex-col mb-4 lg:mb-0">
            <div className="flex items-center justify-between pb-2 text-xs uppercase tracking-widest text-white/60 font-semibold border-b border-white/10 mb-3">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Sparkles className="w-3 h-3 text-amber-400" />
                CHOOSE A PLAYER
              </span>
              <span className="text-[10px] font-mono text-red-400">
                {selectedIndex + 1} / {top15List.length}
              </span>
            </div>

            {/* 4 Columns Grid: 3 rows of 4 + 1 row of 3 = 15 total (sharp corners, compact) */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-w-[340px]">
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
                        ? 'border-2 border-red-600 shadow-[0_0_18px_rgba(220,38,38,0.8)] scale-105 z-20'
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

                    {/* Selected Dual Underline / Double Mark at bottom */}
                    {isSelected && (
                      <div className="absolute bottom-0 inset-x-0 flex flex-col gap-[2px] z-30">
                        <div className="w-full h-[2.5px] bg-red-600 shadow-[0_0_8px_rgba(239,68,68,1)]" />
                        <div className="w-3/4 mx-auto h-[1.5px] bg-red-500/80" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ─── Column 2: Center Player Cutout (Taller Size, Bottom Aligned Edge, Drop-Shadow, Framer Motion) ─── */}
          <div className="lg:col-span-4 relative flex flex-col items-center justify-end min-h-[480px] sm:min-h-[560px] lg:min-h-[620px] overflow-visible">
            
            {/* Background Big Watermark Text */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
              <span className="font-['Bebas_Neue',_sans-serif] text-7xl sm:text-9xl lg:text-[130px] text-white/[0.05] font-black uppercase tracking-wider scale-110 leading-none text-center">
                {activePlayer.name.split(' ')[0]}
              </span>
            </div>

            {/* Graphic Accent Lines */}
            <div className="absolute top-10 right-4 w-28 h-28 rounded-full border border-red-600/20 pointer-events-none animate-pulse" />

            {/* Giant Dynamic Player Name on Top-Right Side with Framer Motion Animation */}
            <div className="absolute top-0 right-2 z-20 pointer-events-none text-right">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`name-container-${activePlayer.id}`}
                  initial={{ opacity: 0, x: 25, y: -5 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, x: -25 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  <span className="block font-['Bebas_Neue',_'Montserrat',_sans-serif] text-4xl sm:text-6xl text-white tracking-widest uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,1)]">
                    {activePlayer.name}
                  </span>
                  <span className="block font-mono text-xs sm:text-sm text-amber-400 font-bold tracking-[0.25em] uppercase drop-shadow">
                    NO. {activePlayer.jerseyNumber || '10'}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Player Cutout with Framer Motion Transition */}
            <div className="relative z-10 w-full max-w-[420px] sm:max-w-[500px] h-[460px] sm:h-[540px] lg:h-[600px] flex items-end justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`img-container-${activePlayer.id}`}
                  initial={{ opacity: 0, scale: 0.94, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -20 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="w-full h-full flex items-end justify-center"
                >
                  <img
                    src={activePlayer.profileImageUrl || activePlayer.coverImageUrl || FALLBACK_IMAGE}
                    alt={activePlayer.name}
                    className="w-full h-full object-contain object-bottom drop-shadow-[0_15px_35px_rgba(0,0,0,0.98)] filter contrast-110 brightness-105"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ─── Column 3: Right Side Clean Aoashi Style Stat Card with Framer Motion ─── */}
          <div className="lg:col-span-4 lg:pt-8 flex flex-col justify-end">
            <AnimatePresence mode="wait">
              <motion.div 
                key={`card-${activePlayer.id}`}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="relative bg-white text-slate-900 rounded-none p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)] border border-slate-300"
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
                    <div className="w-10 h-10 rounded-none bg-slate-950 text-white flex flex-col items-center justify-center font-['Bebas_Neue'] text-xl font-bold leading-none shadow-sm shrink-0">
                      <span className="text-[8px] font-sans text-slate-400 tracking-tighter">NO.</span>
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
