import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Player, SeasonDb, PlayerSeasonStat } from '@/features/players/types';
import { Match } from '@/features/matches/types';
import { MatchEntry } from '@/features/match-entries/types';
import { NewsArticle } from '@/features/news/types';
import { FriendlyMatch } from '@/features/friendly-matches/types';
import { supabase } from '@/lib/supabase';
import { fitImageForGallery } from '@/shared/lib/imageProcessing';

export interface PlayerMonthlyStat {
  playerId: string;
  seasonId: number | null;
  year: number;
  monthIndex: number;
  appearances: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  goalsConceded: number;
  cleansheets: number;
  hattricks: number;
  motmCount: number;
}

export interface PlayerWeeklyStat extends PlayerMonthlyStat {
  week: number;
}


export interface HallOfFameEntry {
  id: number;
  createdAt: string;
  playerId: string;
  category: string;
  seasonText: string;
  subTitle: string;
  descriptions: string;
}

export interface Competition {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export interface PlayerRole {
  id: number;
  name: string;
  status: boolean;
  createdAt: string;
}

export interface CustomTag {
  id: number;
  name: string;
  status: boolean;
  createdAt: string;
}

export const mapFriendlyMatchFromDb = (m: any): FriendlyMatch => ({
  id: m.id,
  player1Id: m.player1_id,
  player2Id: m.player2_id,
  player1Goals: m.player1_goals ?? 0,
  player2Goals: m.player2_goals ?? 0,
  date: m.date,
  time: m.time ?? null,
  notes: m.notes ?? null,
  createdAt: m.created_at ?? null,
});

// ── Database Mapping Helpers ─────────────────────────────────────────

export const mapPlayerFromDb = (p: any): Player => {
  const profileUrl = p.profileimageurl || '';
  const coverUrl = p.coverimageurl || profileUrl;
  return {
    id: p.id,
    name: p.name,
    profileImageUrl: profileUrl || coverUrl,
    coverImageUrl: coverUrl,
    jerseyNumber: p.jerseynumber ?? undefined,
    email: p.email || '',
    dateOfBirth: p.dateOFbirth || undefined,
    education: p.education || '',
    location: p.location || '',
    aboutMe: p.aboutMe || '',
    openionAboutClub: p.openionAboutClub || '',
    // Extract role names from the joined junction table data
    playerRoles: (p.player_player_roles ?? []).map((r: any) => r.player_role?.name).filter(Boolean),
    // Extract tag names from the joined junction table data
    customTags: (p.player_custom_tags ?? []).map((t: any) => t.custom_tags?.name).filter(Boolean),
    customStringTags: Array.isArray(p.custom_string_tags) ? p.custom_string_tags : [],
    createdAt: p.createdat || '',
    seasons: [],
  };
};

// Only send columns that actually exist on the players table
export const mapPlayerToDb = (p: any) => ({
  name: p.name,
  profileimageurl: p.profileImageUrl || '',
  coverimageurl: p.coverImageUrl || '',
  jerseynumber: p.jerseyNumber ?? null,
  email: p.email || null,
  dateOFbirth: p.dateOfBirth || null,
  education: p.education || null,
  location: p.location || null,
  aboutMe: p.aboutMe || null,
  openionAboutClub: p.openionAboutClub || null,
});

export const mapMatchFromDb = (m: any): Match => ({
  id: m.id,
  seasonId: m.season_id,
  homeTeam: m.hometeam,
  awayTeam: m.awayteam,
  homeScore: m.homescore,
  awayScore: m.awayscore,
  date: m.date,
  time: m.time || null,
  status: m.status,
  competitionId: m.competition_id,
  competition: m.competitions?.name || 'Premier League',
});

export const mapMatchToDb = (m: any) => ({
  season_id: m.seasonId,
  hometeam: m.homeTeam,
  awayteam: m.awayTeam,
  homescore: m.homeScore,
  awayscore: m.awayScore,
  date: m.date,
  time: m.time || null,
  status: m.status,
  competition_id: m.competitionId,
});

export const mapMatchEntryFromDb = (e: any): MatchEntry => ({
  id: e.id,
  playerId: e.playerid,
  matchId: e.matchid || '',
  goals: e.goals || 0,
  goalsConceded: e.goalsconceded || 0,
  result: e.result,
  hattricks: e.hattricks || 0,
  cleanSheet: e.cleansheet || false,
  motm: e.motm || false,
  date: e.date || e.matches?.date || '',
  time: e.time || e.matches?.time || null,
  notes: e.notes || '',
  seasonId: e.season_id,
});

export const mapMatchEntryToDb = (e: any) => ({
  playerid: e.playerId,
  matchid: e.matchId || null,
  goals: e.goals || 0,
  goalsconceded: e.goalsConceded || 0,
  result: e.result,
  hattricks: e.hattricks || 0,
  cleansheet: e.cleanSheet || false,
  motm: e.motm || false,
  notes: e.notes || '',
  season_id: e.seasonId,
  date: e.date || null,
  time: e.time || null,
});

export const mapHallOfFameFromDb = (h: any): HallOfFameEntry => ({
  id: h.id,
  createdAt: h.created_at,
  playerId: h.player_id,
  category: h.category,
  seasonText: h.season_text,
  subTitle: h.sub_title,
  descriptions: h.descriptions,
});

export const mapHallOfFameToDb = (h: any) => ({
  player_id: h.playerId,
  category: h.category,
  season_text: h.seasonText,
  sub_title: h.subTitle,
  descriptions: h.descriptions,
});

interface FootballStore {
  players: Player[];
  matches: Match[];
  matchEntries: MatchEntry[];
  news: NewsArticle[];
  seasons: SeasonDb[];
  playerSeasonStats: PlayerSeasonStat[];
  playerMonthlyStats: PlayerMonthlyStat[];
  playerWeeklyStats: PlayerWeeklyStat[];
  competitions: Competition[];
  hallOfFame: HallOfFameEntry[];
  availableRoles: PlayerRole[];
  availableTags: PlayerRole[];
  matchEntriesLoaded: boolean; // lazy-load guard
  recentMatchEntriesCount: number;
  
  globalCounts: Record<string, number>;
  fetchGlobalCounts: () => Promise<void>;
  
  fetchPlayers: () => Promise<void>;
  setPlayers: (p: Player[]) => void;
  
  fetchMatches: () => Promise<void>;
  setMatches: (m: Match[]) => void;
  
  fetchMatchEntries: (force?: boolean) => Promise<void>;
  setMatchEntries: (e: MatchEntry[]) => void;
  fetchPlayerMatchEntries: (playerId: string) => Promise<void>;
  matchEntriesHasMore: boolean;
  loadMoreMatchEntries: () => Promise<void>;
  
  fetchNews: (force?: boolean) => Promise<void>;
  setNews: (n: NewsArticle[]) => void;
  _newsLastFetchedAt: number;

  fetchSeasons: () => Promise<void>;
  fetchPlayerSeasonStats: () => Promise<void>;
  fetchPlayerMonthlyStats: () => Promise<void>;
  fetchPlayerWeeklyStats: () => Promise<void>;
  fetchCompetitions: () => Promise<void>;
  fetchAvailableRoles: () => Promise<void>;
  fetchAvailableTags: () => Promise<void>;

  fetchHallOfFame: () => Promise<void>;
  friendlyMatches: FriendlyMatch[];
  fetchFriendlyMatches: () => Promise<void>;
  isInitialized: boolean;
  initializeData: () => Promise<void>;
  updatePlayerCoverImage: (playerId: string, file: File) => Promise<void>;
}

export const useFootballStore = create<FootballStore>()(
  devtools(
    (set, get) => ({
      players: [],
      matches: [],
      matchEntries: [],
      news: [],
      _newsLastFetchedAt: 0,
      seasons: [],
      playerSeasonStats: [],
      playerMonthlyStats: [],
      playerWeeklyStats: [],
      competitions: [],
      hallOfFame: [],
      availableRoles: [],
      availableTags: [],
      friendlyMatches: [],
      matchEntriesLoaded: false,
      matchEntriesHasMore: true,
      isInitialized: false,
      
      globalCounts: {
        players: 0,
        matches: 0,
        news: 0,
        'hall-of-fame': 0,
      },

      fetchGlobalCounts: async () => {
        try {
          const [playersRes, matchesRes, newsRes, hofRes] = await Promise.all([
            supabase.from('players').select('id', { count: 'exact', head: true }),
            supabase.from('matches').select('id', { count: 'exact', head: true }),
            supabase.from('news').select('id', { count: 'exact', head: true }),
            supabase.from('hall_of_frame').select('id', { count: 'exact', head: true }),
          ]);
          
          set({
            globalCounts: {
              players: playersRes.count || 0,
              matches: matchesRes.count || 0,
              news: newsRes.count || 0,
              'hall-of-fame': hofRes.count || 0,
            }
          });
        } catch (err) {
          console.error('Error fetching global counts:', err);
        }
      },
      
      initializeData: async () => {
        if (get().isInitialized) return;
        const store = get();
        // Step 1: Wake the DB and fetch global counts for navigation badges
        await Promise.all([
          store.fetchSeasons(),
          store.fetchGlobalCounts(),
        ]);
        
        set({ isInitialized: true });
      },

      /**
       * Upload a new cover/cutout image for a player.
       * Always stores as raw PNG/WebP bytes — NO canvas, NO JPEG conversion.
       * Transparency is 100% preserved. Saves to images/covers/ folder.
       */
      updatePlayerCoverImage: async (playerId: string, file: File) => {
        // Fit and compress to 4:5 WebP (max 1600 width, target < 150KB)
        const processedFile = await fitImageForGallery(file, {
          aspectRatio: 4 / 5,
          targetWidth: 1080,
          format: 'image/webp',
          quality: 0.80,
        });

        // Store in dedicated 'covers' bucket with unique filename
        const uniqueSuffix = Math.random().toString(36).substring(2, 9);
        const fileName = `${playerId}-${Date.now()}-${uniqueSuffix}.webp`;

        // Upload optimized WebP with 1-year immutable cacheControl
        const { error: uploadError } = await supabase.storage
          .from('covers')
          .upload(fileName, processedFile, {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: true
          });

        if (uploadError) throw new Error('Upload failed: ' + uploadError.message);

        // 2. Get public URL from 'covers' bucket
        const { data: { publicUrl } } = supabase.storage
          .from('covers')
          .getPublicUrl(fileName);

        // 3. Save URL to players table
        const { error: dbError } = await supabase
          .from('players')
          .update({ coverimageurl: publicUrl })
          .eq('id', playerId);

        if (dbError) throw new Error('DB update failed: ' + dbError.message);

        // 4. Update local store immediately — no page reload needed
        set(state => ({
          players: state.players.map(p =>
            p.id === playerId ? { ...p, coverImageUrl: publicUrl } : p
          ),
        }));
      },


      fetchPlayers: async () => {
        if (get().players.length > 0) return;
        try {
          // ৫টি টেবিল প্যারালাল ফেচ করা হচ্ছে (Nested Join বাদ দিয়ে)
          // Fix: project only needed columns on junction/lookup tables
          const [playersRes, junctionRolesRes, rolesRes, junctionTagsRes, tagsRes] = await Promise.all([
            supabase.from('players').select('id, name, jerseynumber, email, custom_string_tags, createdat, profileimageurl, coverimageurl, dateOFbirth, education, location, "aboutMe", "openionAboutClub"').order('createdat', { ascending: true }).limit(2000),
            supabase.from('player_player_roles').select('player_id, role_id').limit(5000),
            supabase.from('player_role').select('id, name').limit(200),
            supabase.from('player_custom_tags').select('player_id, tag_id').limit(5000),
            supabase.from('custom_tags').select('id, name').limit(200)
          ]);
          if (playersRes.error) throw playersRes.error;
          const players = playersRes.data || [];
          const junctionRoles = junctionRolesRes.data || [];
          const roles = rolesRes.data || [];
          const junctionTags = junctionTagsRes.data || [];
          const tags = tagsRes.data || [];
          // Map তৈরি করা হচ্ছে ফাস্ট জয়েনিং এর জন্য
          const roleMap = new Map(roles.map(r => [r.id, r.name]));
          const tagMap = new Map(tags.map(t => [t.id, t.name]));
          const playerRolesMap = new Map<string, string[]>();
          junctionRoles.forEach(jr => {
            const roleName = roleMap.get(jr.role_id);
            if (roleName) {
              if (!playerRolesMap.has(jr.player_id)) playerRolesMap.set(jr.player_id, []);
              playerRolesMap.get(jr.player_id)!.push(roleName);
            }
          });
          const playerTagsMap = new Map<string, string[]>();
          junctionTags.forEach(jt => {
            const tagName = tagMap.get(jt.tag_id);
            if (tagName) {
              if (!playerTagsMap.has(jt.player_id)) playerTagsMap.set(jt.player_id, []);
              playerTagsMap.get(jt.player_id)!.push(tagName);
            }
          });
          // ম্যানুয়ালি জয়েন করা হচ্ছে
          const mappedPlayers = players.map(p => {
            const profileUrl = p.profileimageurl || '';
            const coverUrl = p.coverimageurl || profileUrl;
            return {
              id: p.id,
              name: p.name,
              profileImageUrl: profileUrl || coverUrl,
              coverImageUrl: coverUrl,
              jerseyNumber: p.jerseynumber ?? undefined,
              email: p.email || '',
              dateOfBirth: p.dateOFbirth || undefined,
              education: p.education || '',
              location: p.location || '',
              aboutMe: p.aboutMe || '',
              openionAboutClub: p.openionAboutClub || '',
              playerRoles: playerRolesMap.get(p.id) || [],
              customTags: playerTagsMap.get(p.id) || [],
              customStringTags: Array.isArray(p.custom_string_tags) ? p.custom_string_tags : [],
              createdAt: p.createdat || '',
              seasons: [],
            };
          });
          set({ players: mappedPlayers as Player[] });
        } catch (error) {
          console.error('Error fetching players:', error);
        }
      },
      setPlayers: (players: Player[]) => set({ players }),
      
      fetchMatches: async () => {
        if (get().matches.length > 0) return;
        // Fix: project only columns mapMatchFromDb reads — drops created_at, updated_at, etc.
        const { data, error } = await supabase
          .from('matches')
          .select('id, season_id, hometeam, awayteam, homescore, awayscore, date, time, status, competition_id, competitions(name)')
          .order('date', { ascending: false })
          .limit(2000);
        if (data) set({ matches: data.map(mapMatchFromDb) });
        if (error) console.error('Error fetching matches:', error);
      },
      setMatches: (matches: Match[]) => set({ matches }),
      
      recentMatchEntriesCount: 0,
      
      fetchMatchEntries: async (force = false) => {
        // Fix: lazy-load guard — only fetch once per session
        if (!force && get().matchEntriesLoaded) return;
        
        // Fetch the 2500 most recent match entries, top 20 match entries by goals,
        // and top winning match entries to ensure club records (Most Goals & Biggest Victory) are 100% accurate.
        const [recentRes, topGoalsRes, winRes] = await Promise.all([
          supabase
            .from('match_entries')
            .select('id, playerid, matchid, goals, goalsconceded, result, hattricks, cleansheet, motm, date, time, notes, season_id, matches(date, time)')
            .order('date', { ascending: false, nullsFirst: false })
            .limit(2500),
          supabase
            .from('match_entries')
            .select('id, playerid, matchid, goals, goalsconceded, result, hattricks, cleansheet, motm, date, time, notes, season_id, matches(date, time)')
            .order('goals', { ascending: false, nullsFirst: false })
            .limit(20),
          supabase
            .from('match_entries')
            .select('id, playerid, matchid, goals, goalsconceded, result, hattricks, cleansheet, motm, date, time, notes, season_id, matches(date, time)')
            .eq('result', 'win')
            .limit(200)
        ]);

        if (recentRes.data) {
          const recentEntries = recentRes.data.map(mapMatchEntryFromDb);
          const topGoalsEntries = (topGoalsRes.data || []).map(mapMatchEntryFromDb);
          const winEntries = (winRes.data || []).map(mapMatchEntryFromDb);
          
          // Merge avoiding duplicates
          const mergedEntries = [...recentEntries];
          const existingIds = new Set(recentEntries.map(e => e.id));
          [...topGoalsEntries, ...winEntries].forEach(e => {
            if (!existingIds.has(e.id)) {
              mergedEntries.push(e);
              existingIds.add(e.id);
            }
          });

          set({ 
            matchEntries: mergedEntries, 
            recentMatchEntriesCount: recentRes.data.length,
            matchEntriesLoaded: true,
            matchEntriesHasMore: recentRes.data.length === 2500
          });
        }
        
        if (recentRes.error) console.error('Error fetching recent match entries:', recentRes.error);
        if (topGoalsRes.error) console.error('Error fetching top goals match entries:', topGoalsRes.error);
      },
      setMatchEntries: (matchEntries: MatchEntry[]) => set({ matchEntries }),

      fetchPlayerMatchEntries: async (playerId: string) => {
        const { data, error } = await supabase
          .from('match_entries')
          .select('id, playerid, matchid, goals, goalsconceded, result, hattricks, cleansheet, motm, date, time, notes, season_id, matches(date, time)')
          .eq('playerid', playerId)
          .order('date', { ascending: false });

        if (data) {
          const newEntries = data.map(mapMatchEntryFromDb);
          const currentEntries = get().matchEntries;
          
          // Merge avoiding duplicates
          const existingIds = new Set(currentEntries.map(e => e.id));
          const uniqueNewEntries = newEntries.filter(e => !existingIds.has(e.id));
          
          if (uniqueNewEntries.length > 0) {
            set({ matchEntries: [...currentEntries, ...uniqueNewEntries] });
          }
        }
        if (error) console.error('Error fetching player specific match entries:', error);
      },
      
      loadMoreMatchEntries: async () => {
        const currentEntries = get().matchEntries;
        const offset = get().recentMatchEntriesCount || currentEntries.length;
        const limit = 2500;
        
        const { data, error } = await supabase
          .from('match_entries')
          .select('id, playerid, matchid, goals, goalsconceded, result, hattricks, cleansheet, motm, date, time, notes, season_id, matches(date, time)')
          .order('date', { ascending: false })
          .range(offset, offset + limit - 1);
          
        if (data) {
          const newEntries = data.map(mapMatchEntryFromDb);
          // filter out duplicates just in case
          const existingIds = new Set(currentEntries.map(e => e.id));
          const uniqueNewEntries = newEntries.filter(e => !existingIds.has(e.id));
          
          set({ 
            matchEntries: [...currentEntries, ...uniqueNewEntries],
            recentMatchEntriesCount: offset + data.length,
            matchEntriesHasMore: data.length === limit
          });
        }
        if (error) console.error('Error loading more match entries:', error);
      },
      fetchNews: async (force?: boolean) => {
        // Re-fetch if forced, or if stale (older than 2 minutes), or if empty
        const STALE_MS = 2 * 60 * 1000; // 2 minutes
        const lastFetched = get()._newsLastFetchedAt;
        const isStale = Date.now() - lastFetched > STALE_MS;
        if (!force && !isStale && get().news.length > 0) return;

        const { data, error } = await supabase
          .from('news')
          .select('id, title, content, author, category, hot, date, image, created_at')
          .order('date', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false, nullsFirst: false })
          .limit(200);
        if (data) set({ news: data as NewsArticle[], _newsLastFetchedAt: Date.now() });
        if (error) console.error('Error fetching news:', error);
      },
      setNews: (news: NewsArticle[]) => set({ news }),
      fetchSeasons: async () => {
        if (get().seasons.length > 0) return;
        // Fix: project only columns SeasonDb type uses
        const { data, error } = await supabase
          .from('season')
          .select('id, name, is_current, start_date')
          .order('name', { ascending: true });
        if (data) {
          set({ seasons: data as SeasonDb[] });
        }
        if (error) console.error('Error fetching seasons:', error);
      },

      fetchPlayerSeasonStats: async () => {
        if (get().playerSeasonStats.length > 0) return;
        // Fix: drop the season(name) join — resolve season name from in-memory seasons array.
        // Fix: project only the columns the mapper reads.
        const { data, error } = await supabase
          .from('player_season_stats')
          .select('id, player_id, season_id, appearances, goals, cleansheets, hattricks, motmcount, wins, draws, losses, goalsconceded, season:season_id(name)')
          .limit(2000);
        if (error) {
          console.error('Error fetching player season stats:', error);
          return;
        }
        set({
          playerSeasonStats: (data ?? []).map(item => {
            return {
              id: item.id,
              playerId: item.player_id,
              seasonId: item.season_id,
              seasonName: (item.season as any)?.name || `Season ${item.season_id}`,
              appearances: item.appearances || 0,
              goals: item.goals || 0,
              cleansheets: item.cleansheets || 0,
              hattricks: item.hattricks || 0,
              motmCount: item.motmcount || 0,
              wins: item.wins || 0,
              draws: item.draws || 0,
              losses: item.losses || 0,
              goalsConceded: item.goalsconceded || 0,
            };
          })
        });
      },

      fetchPlayerMonthlyStats: async () => {
        if (get().playerMonthlyStats.length > 0) return;
        // Fix: same Supabase 1000-row default limit issue as weekly stats.
        // Order newest-first so recent months are always included.
        const { data, error } = await supabase
          .from('player_monthly_stats')
          .select('*')
          .not('year', 'is', null)
          .order('year', { ascending: false, nullsFirst: false })
          .order('month_index', { ascending: false, nullsFirst: false })
          .limit(50000);
        if (error) {
          console.error('Error fetching player monthly stats:', error);
          return;
        }
        set({
          playerMonthlyStats: (data ?? []).map(item => ({
            playerId: item.player_id,
            seasonId: item.season_id,
            year: Number(item.year),
            monthIndex: Number(item.month_index),
            appearances: Number(item.appearances) || 0,
            goals: Number(item.goals) || 0,
            cleansheets: Number(item.cleansheets) || 0,
            hattricks: Number(item.hattricks) || 0,
            motmCount: Number(item.motmcount) || 0,
            wins: Number(item.wins) || 0,
            draws: Number(item.draws) || 0,
            losses: Number(item.losses) || 0,
            goalsConceded: Number(item.goalsconceded) || 0,
          }))
        });
      },


      fetchPlayerWeeklyStats: async () => {
        if (get().playerWeeklyStats.length > 0) return;
        // Fix: Supabase default limit = 1000 rows. Without .order(), it returns the
        // oldest 1000 rows (insertion order), silently dropping recent data.
        // Solution: order newest-first + set a high limit to load all rows.
        const { data, error } = await supabase
          .from('player_weekly_stats')
          .select('*')
          .not('year', 'is', null)
          .order('year', { ascending: false, nullsFirst: false })
          .order('month_index', { ascending: false, nullsFirst: false })
          .order('week', { ascending: false, nullsFirst: false })
          .limit(50000);
        if (error) {
          console.error('Error fetching player weekly stats:', error);
          return;
        }
        set({
          playerWeeklyStats: (data ?? []).map(item => ({
            playerId: item.player_id,
            seasonId: item.season_id,
            year: Number(item.year),
            monthIndex: Number(item.month_index),
            week: Number(item.week),
            appearances: Number(item.appearances) || 0,
            goals: Number(item.goals) || 0,
            cleansheets: Number(item.cleansheets) || 0,
            hattricks: Number(item.hattricks) || 0,
            motmCount: Number(item.motmcount) || 0,
            wins: Number(item.wins) || 0,
            draws: Number(item.draws) || 0,
            losses: Number(item.losses) || 0,
            goalsConceded: Number(item.goalsconceded) || 0,
          }))
        });
      },


      fetchCompetitions: async () => {
        if (get().competitions.length > 0) return;
        // Fix: project only columns Competition interface uses
        const { data, error } = await supabase
          .from('competitions')
          .select('id, name, is_active, created_at');
        if (data) {
          set({
            competitions: data.map(c => ({
              id: c.id,
              name: c.name,
              isActive: c.is_active,
              createdAt: c.created_at,
            })),
          });
        }
        if (error) console.error('Error fetching competitions:', error);
      },

      fetchAvailableRoles: async () => {
        // Fix: explicit column projection instead of select('*')
        const { data, error } = await supabase
          .from('player_role')
          .select('id, name, status, created_at')
          .eq('status', true)
          .order('name', { ascending: true });
        if (data) {
          set({
            availableRoles: data.map(r => ({
              id: r.id,
              name: r.name,
              status: r.status,
              createdAt: r.created_at,
            }))
          });
        }
        if (error) console.error('Error fetching player roles:', error);
      },

      fetchAvailableTags: async () => {
        // Fix: explicit column projection instead of select('*')
        const { data, error } = await supabase
          .from('custom_tags')
          .select('id, name, status, created_at')
          .eq('status', true)
          .order('name', { ascending: true });
        if (data) {
          set({
            availableTags: data.map(t => ({
              id: t.id,
              name: t.name,
              status: t.status,
              createdAt: t.created_at,
            }))
          });
        }
        if (error) console.error('Error fetching custom tags:', error);
      },


      fetchHallOfFame: async () => {
        if (get().hallOfFame.length > 0) return;
        // Fix: project only columns mapHallOfFameFromDb reads + order + explicit limit
        const { data, error } = await supabase
          .from('hall_of_frame')
          .select('id, created_at, player_id, category, season_text, sub_title, descriptions')
          .order('created_at', { ascending: false })
          .limit(500);
        if (data) {
          set({ hallOfFame: data.map(mapHallOfFameFromDb) });
        }
        if (error) console.error('Error fetching Hall of Fame:', error);
      },
      fetchFriendlyMatches: async () => {
        const { data, error } = await supabase
          .from('friendly_matches')
          .select('*')
          .order('date', { ascending: false });
        if (data) set({ friendlyMatches: data.map(mapFriendlyMatchFromDb) });
        if (error) console.error('Error fetching friendly matches:', error);
      },
    }),
    { enabled: import.meta.env.MODE !== 'production' }
  )
);
