-- ==============================================================================
-- Migration: Fix Old Supabase Image URLs After Project Migration
-- Project: https://jwhjistshnelarinyzac.supabase.co
-- Purpose:
--   The project was migrated from wrfsbsxigcaapvjityjv.supabase.co (now DEAD)
--   to jwhjistshnelarinyzac.supabase.co. Any image URLs stored in the DB
--   still pointing to the old domain are broken. This script rewrites them.
--
-- Affected tables & columns:
--   - news.image
--   - players.profileimageurl
--   - players.coverimageurl
--   - club_ranks.image_url
--   - club_achievements.image_url
--   - hall_of_frame.image_url (if it exists)
-- ==============================================================================

-- ── 1. Fix news.image URLs ──
UPDATE public.news
SET image = REPLACE(image, 'wrfsbsxigcaapvjityjv.supabase.co', 'jwhjistshnelarinyzac.supabase.co')
WHERE image IS NOT NULL
  AND image LIKE '%wrfsbsxigcaapvjityjv.supabase.co%';

-- ── 2. Fix players.profileimageurl URLs ──
UPDATE public.players
SET profileimageurl = REPLACE(profileimageurl, 'wrfsbsxigcaapvjityjv.supabase.co', 'jwhjistshnelarinyzac.supabase.co')
WHERE profileimageurl IS NOT NULL
  AND profileimageurl LIKE '%wrfsbsxigcaapvjityjv.supabase.co%';

-- ── 3. Fix players.coverimageurl URLs ──
UPDATE public.players
SET coverimageurl = REPLACE(coverimageurl, 'wrfsbsxigcaapvjityjv.supabase.co', 'jwhjistshnelarinyzac.supabase.co')
WHERE coverimageurl IS NOT NULL
  AND coverimageurl LIKE '%wrfsbsxigcaapvjityjv.supabase.co%';

-- ── 4. Fix club_ranks.image_url URLs ──
UPDATE public.club_ranks
SET image_url = REPLACE(image_url, 'wrfsbsxigcaapvjityjv.supabase.co', 'jwhjistshnelarinyzac.supabase.co')
WHERE image_url IS NOT NULL
  AND image_url LIKE '%wrfsbsxigcaapvjityjv.supabase.co%';

-- ── 5. Fix club_achievements.image_url URLs ──
UPDATE public.club_achievements
SET image_url = REPLACE(image_url, 'wrfsbsxigcaapvjityjv.supabase.co', 'jwhjistshnelarinyzac.supabase.co')
WHERE image_url IS NOT NULL
  AND image_url LIKE '%wrfsbsxigcaapvjityjv.supabase.co%';

-- ── 6. Fix hall_of_frame.image_url URLs (if column exists) ──
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'hall_of_frame' AND column_name = 'image_url'
  ) THEN
    EXECUTE '
      UPDATE public.hall_of_frame
      SET image_url = REPLACE(image_url, ''wrfsbsxigcaapvjityjv.supabase.co'', ''jwhjistshnelarinyzac.supabase.co'')
      WHERE image_url IS NOT NULL
        AND image_url LIKE ''%wrfsbsxigcaapvjityjv.supabase.co%''
    ';
  END IF;
END $$;

-- ── Verification: Count any remaining old URLs ──
-- Run this SELECT after the migration to confirm zero rows remain:
-- SELECT 'news' AS tbl, COUNT(*) FROM news WHERE image LIKE '%wrfsbsxigcaapvjityjv%'
-- UNION ALL
-- SELECT 'players_profile', COUNT(*) FROM players WHERE profileimageurl LIKE '%wrfsbsxigcaapvjityjv%'
-- UNION ALL
-- SELECT 'players_cover', COUNT(*) FROM players WHERE coverimageurl LIKE '%wrfsbsxigcaapvjityjv%'
-- UNION ALL
-- SELECT 'club_ranks', COUNT(*) FROM club_ranks WHERE image_url LIKE '%wrfsbsxigcaapvjityjv%'
-- UNION ALL
-- SELECT 'club_achievements', COUNT(*) FROM club_achievements WHERE image_url LIKE '%wrfsbsxigcaapvjityjv%';
