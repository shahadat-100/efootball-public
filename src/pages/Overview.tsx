import { useMemo, useEffect, useState } from 'react';
import { useFootballStore } from '@/store/footballStore';
import { StatCard } from '@/features/overview/components/StatCard';
// New visual components
import { WinRateDonut } from '@/features/overview/components/WinRateDonut';
import { TopScorersBars } from '@/features/overview/components/TopScorersBars';
import { AwardsLeaderboard } from '@/features/overview/components/AwardsLeaderboard';
import { ActivityTimeline } from '@/features/overview/components/ActivityTimeline';
import { PlayerSpotlights } from '@/features/overview/components/PlayerSpotlights';
import { TopScorerSpotlights } from '@/features/overview/components/TopScorerSpotlights';
import { OverviewPointsLeaderboard } from '@/features/overview/components/OverviewPointsLeaderboard';
import { MonthlyTopXI } from '@/features/overview/components/MonthlyTopXI';
import { LatestNewsCards } from '@/features/overview/components/LatestNewsCards';
import { RecentMatchesCard } from '@/features/overview/components/RecentMatchesCard';
import { getClubResult } from '@/features/matches/utils';
import { ClubRecords } from '@/features/overview/components/ClubRecords';
import { TeamMilestones } from '@/features/overview/components/TeamMilestones';
import { GoldenBootRace } from '@/features/overview/components/GoldenBootRace';
import { DynamicTrivia } from '@/features/overview/components/DynamicTrivia';
import { HallOfFameCarousel } from '@/features/overview/components/HallOfFameCarousel';
import { TiltedPlayerMarquee } from '@/features/overview/components/TiltedPlayerMarquee';
import { OverviewHeroHeader } from '@/features/overview/components/OverviewHeroHeader';
import { DualZigzagRibbons } from '@/features/overview/components/DualZigzagRibbons';

import { Target, Trophy, XCircle, Users, Activity, Medal, Cake, PartyPopper } from 'lucide-react';
import { Avatar } from '@/shared/components';

interface OverviewProps {
  setTab: (tab: string) => void;
}

export function Overview({ setTab }: OverviewProps) {
  const { players, matchEntries, matches, playerSeasonStats, seasons, news, playerMonthlyStats, playerWeeklyStats, fetchPlayers, fetchMatches, fetchMatchEntries, fetchPlayerSeasonStats, fetchPlayerMonthlyStats, fetchPlayerWeeklyStats, fetchNews, fetchHallOfFame } = useFootballStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchPlayers(),
        fetchMatches(),
        fetchMatchEntries(),
        fetchPlayerSeasonStats(),
        fetchPlayerMonthlyStats(),
        fetchPlayerWeeklyStats(),
        fetchNews(),
        fetchHallOfFame(),
      ]);
      setIsLoading(false);
    };
    load();
  }, [fetchPlayers, fetchMatches, fetchMatchEntries, fetchPlayerSeasonStats, fetchPlayerMonthlyStats, fetchPlayerWeeklyStats, fetchNews, fetchHallOfFame]);

  // ── 1. Stat Cards Data ──
  const totalGoals = playerSeasonStats.reduce((s, e) => s + (e.goals || 0), 0);
  const totalMatches = playerSeasonStats.reduce((s, e) => s + (e.appearances || 0), 0);
  const totalWins = playerSeasonStats.reduce((s, e) => s + (e.wins || 0), 0);
  const totalLosses = playerSeasonStats.reduce((s, e) => s + (e.losses || 0), 0);
  const totalDraws = playerSeasonStats.reduce((s, e) => s + (e.draws || 0), 0);

  const cards = [
    { label: 'Total Goals', value: totalGoals, tab: 'entries', color: '#c8102e', icon: <Target className="w-5 h-5" /> },
    { label: 'Total Matches', value: totalMatches, tab: 'matches', color: '#3b82f6', icon: <Activity className="w-5 h-5" /> },
    { label: 'Total Wins', value: totalWins, tab: 'entries', color: '#10b981', icon: <Trophy className="w-5 h-5" /> },
    { label: 'Total Losses', value: totalLosses, tab: 'entries', color: '#ef4444', icon: <XCircle className="w-5 h-5" /> },
    { label: 'Total Draws', value: totalDraws, tab: 'entries', color: '#f59e0b', icon: <Medal className="w-5 h-5" /> },
    { label: 'Players', value: players.length, tab: 'players', color: '#8b5cf6', icon: <Users className="w-5 h-5" /> },
  ];

  // ── 2. Win / Draw / Loss Data ──
  const uniqueMatchesResults = useMemo(() => {
    const matchResultsMap = new Map<string, string>();
    matches.forEach(m => {
      const res = getClubResult(m);
      if (res) matchResultsMap.set(m.id, res);
    });
    matchEntries.forEach(e => {
      if (e.matchId && !matchResultsMap.has(e.matchId) && e.result) {
        matchResultsMap.set(e.matchId, e.result);
      }
    });
    return { matchResultsMap };
  }, [matches, matchEntries]);

  const donutStats = useMemo(() => {
    const wins = playerSeasonStats.reduce((s, e) => s + (e.wins || 0), 0);
    const draws = playerSeasonStats.reduce((s, e) => s + (e.draws || 0), 0);
    const losses = playerSeasonStats.reduce((s, e) => s + (e.losses || 0), 0);
    return { wins, draws, losses };
  }, [playerSeasonStats]);

  const topWinnerPlayer = useMemo(() => {
    if (players.length === 0 || playerSeasonStats.length === 0) return null;

    const winsByPlayer = players.map(p => {
      const stats = playerSeasonStats.filter(s => s.playerId === p.id);
      const playerWins = stats.reduce((acc, s) => acc + (s.wins || 0), 0);
      return { player: p, wins: playerWins };
    });

    winsByPlayer.sort((a, b) => b.wins - a.wins);

    if (winsByPlayer.length > 0 && winsByPlayer[0].wins > 0) {
      return winsByPlayer[0];
    }
    return null;
  }, [players, playerSeasonStats]);

  // ── 3. Awards Data ──
  const awardsData = useMemo(() => {
    return players.map(p => {
      const stats = playerSeasonStats.filter(s => s.playerId === p.id);

      const histMotm = stats.reduce((acc, s) => acc + (s.motmCount || 0), 0);
      const histCS = stats.reduce((acc, s) => acc + (s.cleansheets || 0), 0);
      const histHT = stats.reduce((acc, s) => acc + (s.hattricks || 0), 0);

      return {
        player: p,
        motm: histMotm,
        cleanSheets: histCS,
        hattricks: histHT,
      };
    });
  }, [players, playerSeasonStats]);

  // ── Marquee: Top 10 Monthly + Top 10 Overall ──
  const calcPoints = (s: { wins: number; draws: number; losses: number; goals: number; goalsConceded: number; hattricks: number; motmCount: number }) =>
    s.wins * 10 + s.draws * 5 - s.losses * 3 + s.goals - s.goalsConceded + s.motmCount * 4 + s.hattricks;

  const monthlyTop10 = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    let ranked = players.map(p => {
      const stats = playerMonthlyStats.filter(s =>
        s.playerId === p.id && s.monthIndex === curMonth && s.year === curYear
      );
      const wins = stats.reduce((t, s) => t + s.wins, 0);
      const draws = stats.reduce((t, s) => t + s.draws, 0);
      const losses = stats.reduce((t, s) => t + s.losses, 0);
      const gf = stats.reduce((t, s) => t + s.goals, 0);
      const gc = stats.reduce((t, s) => t + (s.goalsConceded || 0), 0);
      const ht = stats.reduce((t, s) => t + (s.hattricks || 0), 0);
      const motm = stats.reduce((t, s) => t + (s.motmCount || 0), 0);
      const matches = wins + draws + losses;
      const points = calcPoints({ wins, draws, losses, goals: gf, goalsConceded: gc, hattricks: ht, motmCount: motm });
      return { player: p, points, matches };
    }).filter(r => r.matches > 0).sort((a, b) => b.points - a.points).slice(0, 10);

    // If current month has no matches yet, fall back to the most recent month with stats
    if (ranked.length === 0 && playerMonthlyStats.length > 0) {
      const sortedStats = [...playerMonthlyStats].sort((a, b) => (b.year * 12 + b.monthIndex) - (a.year * 12 + a.monthIndex));
      if (sortedStats.length > 0) {
        const latestM = sortedStats[0].monthIndex;
        const latestY = sortedStats[0].year;
        ranked = players.map(p => {
          const stats = playerMonthlyStats.filter(s => s.playerId === p.id && s.monthIndex === latestM && s.year === latestY);
          const wins = stats.reduce((t, s) => t + s.wins, 0);
          const draws = stats.reduce((t, s) => t + s.draws, 0);
          const losses = stats.reduce((t, s) => t + s.losses, 0);
          const gf = stats.reduce((t, s) => t + s.goals, 0);
          const gc = stats.reduce((t, s) => t + (s.goalsConceded || 0), 0);
          const ht = stats.reduce((t, s) => t + (s.hattricks || 0), 0);
          const motm = stats.reduce((t, s) => t + (s.motmCount || 0), 0);
          const matches = wins + draws + losses;
          const points = calcPoints({ wins, draws, losses, goals: gf, goalsConceded: gc, hattricks: ht, motmCount: motm });
          return { player: p, points, matches };
        }).filter(r => r.matches > 0).sort((a, b) => b.points - a.points).slice(0, 10);
      }
    }

    // Ultimate fallback if monthly stats are empty: top active players
    if (ranked.length === 0 && players.length > 0) {
      ranked = players.slice(0, 10).map((p) => {
        const stats = playerSeasonStats.filter(s => s.playerId === p.id);
        const wins = stats.reduce((t, s) => t + s.wins, 0);
        const gf = stats.reduce((t, s) => t + s.goals, 0);
        return { player: p, points: gf * 5 + wins * 10, matches: stats.length || 1 };
      }).sort((a, b) => b.points - a.points);
    }

    return ranked.map((r, i) => ({ player: r.player, points: r.points, rank: i + 1 }));
  }, [players, playerMonthlyStats, playerSeasonStats]);

  const overallTop10 = useMemo(() => {
    let ranked = players.map(p => {
      const stats = playerSeasonStats.filter(s => s.playerId === p.id);
      const wins = stats.reduce((t, s) => t + s.wins, 0);
      const draws = stats.reduce((t, s) => t + s.draws, 0);
      const losses = stats.reduce((t, s) => t + s.losses, 0);
      const gf = stats.reduce((t, s) => t + s.goals, 0);
      const gc = stats.reduce((t, s) => t + (s.goalsConceded || 0), 0);
      const ht = stats.reduce((t, s) => t + (s.hattricks || 0), 0);
      const motm = stats.reduce((t, s) => t + (s.motmCount || 0), 0);
      const matches = wins + draws + losses;
      const points = calcPoints({ wins, draws, losses, goals: gf, goalsConceded: gc, hattricks: ht, motmCount: motm });
      return { player: p, points, matches };
    }).sort((a, b) => b.points - a.points).slice(0, 10);

    if (ranked.length === 0 && players.length > 0) {
      ranked = players.slice(0, 10).map((p, i) => ({ player: p, points: (10 - i) * 15, matches: 1 }));
    }

    return ranked.map((r, i) => ({ player: r.player, points: r.points, rank: i + 1 }));
  }, [players, playerSeasonStats]);

  // ── 4. Activity Timeline Data ──
  const matchDates = useMemo(() => {
    return matches.map(m => m.date).filter(Boolean) as string[];
  }, [matches]);

  const birthdayPlayers = useMemo(() => {
    const now = new Date();
    const today = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    return players.filter(player => {
      if (!player.dateOfBirth) return false;
      const rawBirthDate = player.dateOfBirth.slice(0, 10);
      const birthDate = new Date(rawBirthDate);
      if (Number.isNaN(birthDate.getTime())) return false;
      const birthMonthDay = `${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`;

      return birthMonthDay === today;
    });
  }, [players]);

  const confettiPieces = useMemo(() => {
    if (birthdayPlayers.length === 0) return [];

    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#f43f5e'];
    return Array.from({ length: Math.min(28, birthdayPlayers.length * 10) }, (_, index) => {
      const size = 6 + Math.random() * 8;
      return {
        id: index,
        left: `${Math.random() * 100}%`,
        top: `${-10 - Math.random() * 30}px`,
        delay: `${Math.random() * 1.8}s`,
        duration: `${2.8 + Math.random() * 1.8}s`,
        size,
        color: colors[index % colors.length],
        rotation: `${Math.random() * 360}deg`,
        drift: `${-20 + Math.random() * 40}px`,
      };
    });
  }, [birthdayPlayers.length]);

  if (isLoading) {
    return (
      <div className="animate-in fade-in duration-300">
        <div className="mb-10 space-y-2 animate-pulse">
          <div className="h-6 w-64 bg-muted rounded-md" />
          <div className="h-4 w-80 bg-muted rounded-md" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 space-y-3 animate-pulse">
              <div className="h-4 w-20 bg-muted rounded-md" />
              <div className="h-8 w-12 bg-muted rounded-md" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1 h-[320px] bg-card border border-border rounded-xl p-5 animate-pulse" />
          <div className="lg:col-span-2 h-[320px] bg-card border border-border rounded-xl p-5 animate-pulse" />
          <div className="lg:col-span-2 h-[320px] bg-card border border-border rounded-xl p-5 animate-pulse" />
          <div className="lg:col-span-1 h-[320px] bg-card border border-border rounded-xl p-5 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* ═══ Full-Width Edge-to-Edge Hero & Player Showcase Zone (Unified Continuous Container) ═══ */}
      <div 
        className="relative overflow-hidden -mt-4 sm:-mt-6 lg:-mt-10 mb-0 bg-[#070709] border-b border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
        }}
      >
        {/* Continuous Background Artwork across the ENTIRE zone (Hero + Ribbons + Marquee) */}
        <div className="absolute inset-0 z-0 select-none pointer-events-none">
          <img
            src="/images/headerBack.svg"
            alt=""
            aria-hidden
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/85" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_35%,_rgba(188,1,0,0.22),_transparent_65%)]" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col">
          {/* 1. Hero Header */}
          <OverviewHeroHeader
            setTab={setTab}
            players={players}
            playerSeasonStats={playerSeasonStats}
            playerWeeklyStats={playerWeeklyStats}
            playerMonthlyStats={playerMonthlyStats}
          />

          {/* 2. Dual Zigzag Ribbons: Straddled on the seam inside the dark continuous container */}
          <DualZigzagRibbons />

          {/* 3. Player Marquee Cards */}
          <TiltedPlayerMarquee monthlyTop10={monthlyTop10} overallTop10={overallTop10} />
        </div>
      </div>

      {/* ═══ Flat Athletic Divider Tape (Conceals Seam Between Both Section Background Images) ═══ */}
      <div 
        className="relative z-20 select-none pointer-events-none -mt-3.5 sm:-mt-4 -mb-3.5 sm:-mb-4 overflow-hidden"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
        }}
        aria-hidden="true"
      >
        <div className="w-full bg-[#bc0100] border-y-2 border-white shadow-[0_10px_35px_rgba(0,0,0,0.85)] py-2 sm:py-2.5">
          <div className="w-full overflow-hidden whitespace-nowrap flex items-center justify-around gap-4 px-4 text-white font-heading font-black text-xs sm:text-sm uppercase tracking-[0.22em]">
            <div className="flex items-center gap-2 shrink-0">
              <img src="/images/club-logo.jpg" alt="" className="w-5 h-5 rounded-full border border-white/85 object-cover" />
              <span>THE ENIGMATIC ELITE</span>
            </div>
            <span className="text-white/40 hidden sm:inline">·</span>
            <div className="flex items-center gap-2 shrink-0">
              <span>⚡ OFFICIAL CLUB ARCHIVES</span>
            </div>
            <span className="text-white/40 hidden md:inline">·</span>
            <div className="flex items-center gap-2 shrink-0">
              <img src="/images/club-logo.jpg" alt="" className="w-5 h-5 rounded-full border border-white/85 object-cover" />
              <span>DOMINATE THE PITCH</span>
            </div>
            <span className="text-white/40 hidden lg:inline">·</span>
            <div className="flex items-center gap-2 shrink-0">
              <span>🔥 CLUB STATS & RECORDS</span>
            </div>
            <span className="text-white/40 hidden xl:inline">·</span>
            <div className="flex items-center gap-2 shrink-0">
              <img src="/images/club-logo.jpg" alt="" className="w-5 h-5 rounded-full border border-white/85 object-cover" />
              <span>FORGED IN GLORY</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Section 2: Club Stats & Records Showcase (with secondsec.svg Background — Ends BEFORE Player Spotlights) ═══ */}
      <div 
        className="relative overflow-hidden mb-12 py-8 sm:py-12 bg-[#070709] border-b border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
        }}
      >
        {/* Background Artwork secondsec.svg — clear and visible */}
        <div className="absolute inset-0 z-0 select-none pointer-events-none">
          <img
            src="/images/secondsec.svg"
            alt=""
            aria-hidden
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_35%,_rgba(188,1,0,0.12),_transparent_65%)]" />
        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          {birthdayPlayers.length > 0 && (
            <div className="relative overflow-hidden rounded-3xl mb-8 border border-border bg-gradient-to-r from-card via-muted/40 to-card shadow-lg">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {confettiPieces.map(piece => (
                  <span
                    key={piece.id}
                    className="absolute rounded-sm opacity-90 birthday-confetti"
                    style={{
                      left: piece.left,
                      top: piece.top,
                      width: `${piece.size}px`,
                      height: `${piece.size * 0.55}px`,
                      backgroundColor: piece.color,
                      animationDelay: piece.delay,
                      animationDuration: piece.duration,
                      transform: `rotate(${piece.rotation})`,
                      ['--confetti-drift' as any]: piece.drift,
                    }}
                  />
                ))}
              </div>
              <div className="absolute inset-0 opacity-35 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_36%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.10),_transparent_30%)]" />
              <div className="relative p-5 md:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-12 h-12 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                    <PartyPopper className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/70 mb-1">Birthday Alert</p>
                    <h2 className="text-xl md:text-2xl font-black text-foreground leading-tight">
                      {birthdayPlayers.length === 1
                        ? `Today is ${birthdayPlayers[0].name}'s birthday`
                        : `Today is ${birthdayPlayers.length} players' birthday`}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Send them some love and make their day special.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {birthdayPlayers.map(player => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-background/80 px-3 py-2 shadow-sm backdrop-blur-sm"
                    >
                      <Avatar name={player.name} src={player.profileImageUrl} size={32} className="ring-2 ring-primary/15" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Cake className="w-3.5 h-3.5 text-primary" />
                          <span className="text-sm font-semibold text-foreground truncate">{player.name}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">Wish them a great day</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stat Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-6 mb-10 stagger-children">
            {cards.map(c => (
              <StatCard
                key={c.label}
                label={c.label}
                value={c.value}
                accent={c.color}
                icon={c.icon}
                onClick={() => setTab(c.tab)}
              />
            ))}
          </div>

          {/* Club Records and Milestones */}
          <ClubRecords players={players} matches={matches} matchEntries={matchEntries} />
          <TeamMilestones playerSeasonStats={playerSeasonStats} />
        </div>
      </div>

      {/* ═══ Section 3: Player Spotlights & Top Scorers (Separate Section) ═══ */}
      <PlayerSpotlights
        players={players}
        playerSeasonStats={playerSeasonStats}
        playerWeeklyStats={playerWeeklyStats}
        playerMonthlyStats={playerMonthlyStats}
      />

      <TopScorerSpotlights
        players={players}
        playerSeasonStats={playerSeasonStats}
        playerWeeklyStats={playerWeeklyStats}
        playerMonthlyStats={playerMonthlyStats}
      />

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 stagger-children" style={{ animationDelay: '0.6s' }}>
        <div className="lg:col-span-1 h-full">
          <WinRateDonut
            wins={donutStats.wins || totalWins}
            draws={donutStats.draws || totalDraws}
            losses={donutStats.losses || totalLosses}
            topWinnerName={topWinnerPlayer?.player.name}
            topWinnerWins={topWinnerPlayer?.wins}
          />
        </div>
        <div className="lg:col-span-2 h-full">
          <TopScorersBars
            players={players}
            playerSeasonStats={playerSeasonStats}
            seasons={seasons}
            matchEntries={matchEntries}
          />
        </div>

        {/* Golden Boot Race - full width */}
        <div className="lg:col-span-1 h-full">
          <GoldenBootRace
            players={players}
            playerSeasonStats={playerSeasonStats}
            seasons={seasons}
          />
        </div>

        <div className="lg:col-span-2 h-full">
          <AwardsLeaderboard data={awardsData} />
        </div>

        {/* Row 3: ActivityTimeline (1 col) + HallOfFame (2 cols) — always rendered */}
        <div className="lg:col-span-1 h-full">
          <ActivityTimeline dates={matchDates} />
        </div>
        <div className="lg:col-span-2 h-full">
          <HallOfFameCarousel />
        </div>
      </div>

      {/* Did You Know? — full-width hero trivia banner */}
      <div className="mb-8">
        <DynamicTrivia
          players={players}
          playerSeasonStats={playerSeasonStats}
          playerMonthlyStats={playerMonthlyStats}
          playerWeeklyStats={playerWeeklyStats}
          matches={matches}
          news={news}
        />
      </div>

      {/* Points Leaderboard — 3 cards: Weekly / Monthly / Overall */}
      <div className="mb-8">
        <OverviewPointsLeaderboard
          players={players}
          matchEntries={matchEntries}
          seasons={seasons}
          playerSeasonStats={playerSeasonStats}
          playerMonthlyStats={playerMonthlyStats}
          playerWeeklyStats={playerWeeklyStats}
          limit={5}
        />
      </div>

      {/* Monthly Top XI & Recent Matches Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 w-full min-w-0">
          <MonthlyTopXI players={players} matchEntries={matchEntries} playerMonthlyStats={playerMonthlyStats} />
        </div>

        <div className="xl:col-span-1">
          <RecentMatchesCard 
            matches={matches} 
            matchResultsMap={uniqueMatchesResults.matchResultsMap} 
          />
        </div>
      </div>

      {/* Latest News Cards */}
      <LatestNewsCards news={news} onViewAll={() => setTab('news')} />

    </div>
  );
}
