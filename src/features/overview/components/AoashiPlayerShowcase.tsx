import React, { useState, useMemo } from 'react';
import { Player, PlayerSeasonStat } from '@/features/players/types';
import { PlayerMonthlyStat, PlayerWeeklyStat } from '@/store/footballStore';
import { ChevronLeft, ChevronRight, Award, Flame, Target, Trophy, Sparkles } from 'lucide-react';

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
    // If overallTop10 provided from parent, map with stats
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

    // Sort by points descending, then goals, then appearances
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

  // Primary position role or fallback
  const primaryRole = activePlayer.playerRoles?.[0] || 'FORWARD / MIDFIELDER';
  const customTag = activePlayer.customTags?.[0] || activePlayer.customStringTags?.[0] || 'FIRST TEAM ELITE';

  return (
    <section className="relative w-full my-8 sm:my-14 overflow-hidden select-none">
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* ═══ Header Title Bar (Aoashi Anime Typography) ═══ */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 sm:pb-10 border-b border-white/10 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <span className="font-sans text-xs uppercase tracking-[0.3em] text-red-500 font-extrabold">
                OFFICIAL SQUAD DOSSIER
              </span>
            </div>
            <h2 className="font-['Bebas_Neue',_sans-serif] text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              CHARACTER <span className="text-red-600">//</span> ELITE ROSTER
            </h2>
          </div>

          <div className="flex items-center gap-2 text-white/50 text-xs font-mono tracking-widest uppercase">
            <span>RANK #01 - #{top15List.length.toString().padStart(2, '0')}</span>
            <span>·</span>
            <span className="text-amber-400 font-semibold">TOP 15 OVERALL</span>
          </div>
        </div>

        {/* ═══ Main Showcase Grid (3 Columns: Left Grid | Center Cutout | Right Stat Card) ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* ─── Column 1: Left 15-Player Thumbnail Grid (lg:col-span-4) ─── */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 text-xs uppercase tracking-widest text-white/60 font-semibold border-b border-white/10 mb-4">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                CHOOSE A PLAYER
              </span>
              <span className="text-[11px] font-mono text-red-400">
                {selectedIndex + 1} / {top15List.length}
              </span>
            </div>

            {/* 4 Columns Grid: 3 rows of 4 + 1 row of 3 = 15 total */}
            <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
              {top15List.map((entry, idx) => {
                const isSelected = idx === selectedIndex;
                const p = entry.player;
                const imgSrc = p.profileImageUrl || p.coverImageUrl || FALLBACK_IMAGE;

                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedIndex(idx)}
                    type="button"
                    className={`group relative aspect-square rounded-xl overflow-hidden transition-all duration-300 focus:outline-none border-2 ${
                      isSelected
                        ? 'border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.7)] scale-105 z-20'
                        : 'border-white/15 hover:border-white/40 bg-black/40 hover:scale-102 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {/* Background image */}
                    <img
                      src={imgSrc}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                    {/* Rank Indicator Badge */}
                    <div
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold leading-none ${
                        idx === 0
                          ? 'bg-amber-500 text-black'
                          : idx === 1
                          ? 'bg-slate-300 text-black'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-black/70 text-white/90 border border-white/20'
                      }`}
                    >
                      #{idx + 1}
                    </div>

                    {/* Player Name at bottom */}
                    <div className="absolute inset-x-0 bottom-0 p-1 text-center">
                      <p className="text-[10px] sm:text-[11px] font-sans font-bold text-white truncate leading-tight drop-shadow">
                        {p.name.split(' ')[0]}
                      </p>
                    </div>

                    {/* Active Indicator Bar */}
                    {isSelected && (
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-red-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ─── Column 2: Center Cutout & Giant Anime Typography (lg:col-span-4) ─── */}
          <div className="lg:col-span-4 relative flex flex-col items-center justify-end min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden">
            
            {/* Background Big Watermark Text (Player First/Last Name) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
              <span className="font-['Bebas_Neue',_sans-serif] text-7xl sm:text-9xl lg:text-[140px] text-white/[0.06] font-black uppercase tracking-wider scale-110 leading-none text-center transition-all duration-700">
                {activePlayer.name.split(' ')[0]}
              </span>
            </div>

            {/* Hexagon / Geometric Graphic Accent from Aoashi */}
            <div className="absolute top-8 right-6 w-32 h-32 rounded-full border border-red-600/20 pointer-events-none animate-pulse" />
            <div className="absolute bottom-16 left-4 w-24 h-24 rounded-full border border-amber-500/20 pointer-events-none" />

            {/* Giant Dynamic Player Name on Top-Right Side of Player with Stylish Font */}
            <div className="absolute top-2 right-2 z-20 pointer-events-none text-right">
              <span className="block font-['Action_Comics',_'Bebas_Neue',_sans-serif] text-3xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-l from-white via-white/90 to-red-500 tracking-wider uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] animate-in fade-in slide-in-from-right-4 duration-500 key={activePlayer.id}">
                {activePlayer.name}
              </span>
              <span className="block font-mono text-[11px] text-amber-400 font-semibold tracking-[0.25em] uppercase">
                {primaryRole} · #{activePlayer.jerseyNumber || '10'}
              </span>
            </div>

            {/* Half-cut Player Cutout with Smart Bottom Gradient Blend */}
            <div
              key={activePlayer.id}
              className="relative z-10 w-full max-w-[340px] sm:max-w-[400px] h-[340px] sm:h-[420px] lg:h-[480px] flex items-end justify-center animate-in fade-in zoom-in-95 duration-500"
            >
              <img
                src={activePlayer.profileImageUrl || activePlayer.coverImageUrl || FALLBACK_IMAGE}
                alt={activePlayer.name}
                className="w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] filter contrast-105"
              />
              
              {/* Bottom gradient to seamlessly blend half-cut image edge */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-transparent pointer-events-none" />
            </div>

            {/* Ground shadow beneath player */}
            <div className="w-48 sm:w-64 h-6 bg-black/80 blur-xl rounded-full -mt-3 z-0" />
          </div>

          {/* ─── Column 3: Right Side Aoashi Style Stat Card (lg:col-span-4) ─── */}
          <div className="lg:col-span-4">
            <div 
              key={activePlayer.id}
              className="relative bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.7)] border-4 border-slate-900/10 animate-in fade-in slide-in-from-right-6 duration-500"
            >
              {/* Top Accent Bar: Japanese / Manga Dossier Badge */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-dashed border-slate-300 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-yellow-400 text-black font-extrabold text-[10px] tracking-wider rounded uppercase">
                      RANK #{selectedIndex + 1}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
                      OVERALL LEADERBOARD
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight mt-1 font-['Montserrat',_sans-serif]">
                    {activePlayer.name}
                  </h3>
                </div>

                {activePlayer.jerseyNumber && (
                  <div className="w-12 h-12 rounded-2xl bg-slate-950 text-white flex flex-col items-center justify-center font-['Bebas_Neue'] text-2xl font-bold leading-none shadow-md shrink-0">
                    <span className="text-[9px] font-sans text-slate-400 tracking-tighter">NO.</span>
                    {activePlayer.jerseyNumber}
                  </div>
                )}
              </div>

              {/* Player Bio / Tactical Description */}
              <div className="mb-6">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed line-clamp-4 font-medium">
                  {activePlayer.aboutMe ||
                    `${activePlayer.name} is one of the premier pillars of the club, holding a distinguished place among the Top 15 ranked performers with clinical finishing and game-defining leadership on the pitch.`}
                </p>
              </div>

              {/* Aoashi Styled Key-Value Information Strip */}
              <div className="space-y-2.5 mb-6 text-xs sm:text-sm">
                {/* Role / Tag */}
                <div className="flex items-center gap-3">
                  <span className="w-24 px-2 py-1 bg-blue-600 text-white font-bold text-[10px] uppercase tracking-wider rounded text-center shrink-0">
                    POSITION
                  </span>
                  <span className="font-bold text-slate-900 truncate">
                    {primaryRole}
                  </span>
                </div>

                {/* Tag / Category */}
                <div className="flex items-center gap-3">
                  <span className="w-24 px-2 py-1 bg-red-600 text-white font-bold text-[10px] uppercase tracking-wider rounded text-center shrink-0">
                    STATUS
                  </span>
                  <span className="font-bold text-slate-900 truncate">
                    {customTag}
                  </span>
                </div>

                {/* Win Rate */}
                <div className="flex items-center gap-3">
                  <span className="w-24 px-2 py-1 bg-amber-500 text-black font-bold text-[10px] uppercase tracking-wider rounded text-center shrink-0">
                    WIN RATE
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {winRate}% ({activeStats.wins}W / {activeStats.appearances}M)
                  </span>
                </div>
              </div>

              {/* Compact 4-Box Performance Metrics */}
              <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-100 border border-slate-200 mb-6">
                <div className="p-2 rounded-xl bg-white shadow-sm flex items-center gap-2.5">
                  <Flame className="w-4 h-4 text-red-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-semibold block leading-tight">PTS</span>
                    <span className="font-['Bebas_Neue'] text-lg text-slate-900 font-bold leading-none">
                      {activeStats.points}
                    </span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-white shadow-sm flex items-center gap-2.5">
                  <Target className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-semibold block leading-tight">GOALS</span>
                    <span className="font-['Bebas_Neue'] text-lg text-slate-900 font-bold leading-none">
                      {activeStats.goals}
                    </span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-white shadow-sm flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-semibold block leading-tight">MATCHES</span>
                    <span className="font-['Bebas_Neue'] text-lg text-slate-900 font-bold leading-none">
                      {activeStats.appearances}
                    </span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-white shadow-sm flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-purple-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-semibold block leading-tight">MOTM</span>
                    <span className="font-['Bebas_Neue'] text-lg text-slate-900 font-bold leading-none">
                      {activeStats.motmCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Nav Slider Controls (< > buttons) */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-mono text-slate-500 font-semibold uppercase">
                  SLIDE TO SWITCH
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    type="button"
                    aria-label="Previous Player"
                    className="w-10 h-10 rounded-full border-2 border-slate-300 text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNext}
                    type="button"
                    aria-label="Next Player"
                    className="w-10 h-10 rounded-full border-2 border-slate-300 text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
