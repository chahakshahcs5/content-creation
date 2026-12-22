-- ==============================================================================
-- Supabase Schema for Content Creation & Instagram Publishing Platform
-- Execute this script in your Supabase Dashboard -> SQL Editor
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Enums
DO $$ BEGIN
    CREATE TYPE post_type AS ENUM ('IMAGE', 'CAROUSEL');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE post_status AS ENUM ('DRAFT', 'PROCESSING', 'PROCESSED', 'PUBLISHING', 'PUBLISHED', 'FAILED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create Posts Table
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type post_type NOT NULL DEFAULT 'IMAGE',
    status post_status NOT NULL DEFAULT 'DRAFT',
    caption TEXT NOT NULL DEFAULT '',
    hashtags TEXT[] DEFAULT '{}',
    sources TEXT[] DEFAULT '{}',
    source_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    alt_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    instagram_post_id TEXT,
    instagram_url TEXT,
    version INT NOT NULL DEFAULT 1,
    synced_version INT NOT NULL DEFAULT 0,
    last_synced_at TIMESTAMPTZ
);

-- Safe additive migration for existing databases
ALTER TABLE posts ADD COLUMN IF NOT EXISTS sources TEXT[] DEFAULT '{}';
-- Structured sources: ordered list of {"title": "...", "url": "https://..."} (url optional).
-- `sources` is kept as the legacy flat citation text; the app reads `source_items`.
ALTER TABLE posts ADD COLUMN IF NOT EXISTS source_items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS synced_version INT NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;
UPDATE posts
SET synced_version = version,
    last_synced_at = COALESCE(last_synced_at, published_at)
WHERE status = 'PUBLISHED' AND synced_version = 0;

CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- Trigger to auto-update updated_at on posts
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_posts_updated_at ON posts;
CREATE TRIGGER trigger_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 3. Create Media Table
CREATE TABLE IF NOT EXISTS media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    original_path TEXT NOT NULL,
    processed_path TEXT,
    original_url TEXT,
    processed_url TEXT,
    "order" INT NOT NULL DEFAULT 1,
    mime_type TEXT NOT NULL,
    width INT,
    height INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_post_id ON media(post_id);
CREATE INDEX IF NOT EXISTS idx_media_order ON media(post_id, "order");

-- 4. Create Processing Jobs Table
CREATE TABLE IF NOT EXISTS processing_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    status job_status NOT NULL DEFAULT 'PENDING',
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_processing_jobs_post_id ON processing_jobs(post_id);
CREATE INDEX IF NOT EXISTS idx_processing_jobs_status ON processing_jobs(status);

-- 5. Create Storage Buckets (public media + private config/sessions)
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-creation', 'content-creation', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('private-config', 'private-config', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- 6. Storage Security Policies for content-creation bucket
-- Allow public read access to rendered media; all writes/deletes go through
-- server-side service role or signed upload URLs (/api/upload-url).
DO $$ BEGIN
    CREATE POLICY "Public Media Read"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'content-creation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DROP POLICY IF EXISTS "Allow Media Upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow Media Update" ON storage.objects;
DROP POLICY IF EXISTS "Allow Media Delete" ON storage.objects;

-- 7. Reusable Brand Themes & Backgrounds Table (curated + user-uploaded)
CREATE TABLE IF NOT EXISTS public.brand_themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT 'Custom Theme',
    description TEXT NOT NULL DEFAULT '',
    style_family TEXT NOT NULL DEFAULT 'editorial',
    handle TEXT NOT NULL DEFAULT '',
    brand_name TEXT NOT NULL DEFAULT '',
    polarity TEXT NOT NULL DEFAULT 'auto' CHECK (polarity IN ('auto', 'light', 'dark')),
    active_cover_style TEXT NOT NULL DEFAULT 'hero',
    cover_bg_path TEXT NOT NULL DEFAULT '',
    cover_bg_url TEXT NOT NULL DEFAULT '',
    spare_cover_bg_path TEXT,
    spare_cover_bg_url TEXT,
    slide_bg_path TEXT NOT NULL DEFAULT '',
    slide_bg_url TEXT NOT NULL DEFAULT '',
    logo_path TEXT,
    logo_url TEXT,
    palette JSONB NOT NULL DEFAULT '{}'::jsonb,
    theme_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    recommended_keywords TEXT[] NOT NULL DEFAULT '{}',
    is_builtin BOOLEAN NOT NULL DEFAULT false,
    is_custom BOOLEAN NOT NULL DEFAULT false,
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_brand_themes_polarity ON public.brand_themes(polarity, is_builtin);

DROP TRIGGER IF EXISTS trigger_brand_themes_updated_at ON brand_themes;
CREATE TRIGGER trigger_brand_themes_updated_at
    BEFORE UPDATE ON brand_themes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 8. Templates Catalog (PPT & Infographic templates across all 37 keywords)
CREATE TABLE IF NOT EXISTS public.templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    keyword_slug TEXT NOT NULL,
    keyword_name TEXT NOT NULL,
    category_slug TEXT NOT NULL,
    category_name TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('ppt', 'infographic')),
    variant_key TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    default_slide_count INT NOT NULL DEFAULT 10,
    min_slides INT NOT NULL DEFAULT 10 CHECK (min_slides >= 1),
    max_slides INT NOT NULL DEFAULT 20 CHECK (max_slides <= 20),
    supported_aspects TEXT[] NOT NULL DEFAULT ARRAY['4:5','1:1','9:16','16:9','4:3','a4','custom'],
    recommended_themes TEXT[] NOT NULL DEFAULT '{}',
    tags TEXT[] NOT NULL DEFAULT '{}',
    default_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema_spec JSONB NOT NULL DEFAULT '{}'::jsonb,
    block_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    pptx_storage_path TEXT,
    preview_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_builtin BOOLEAN NOT NULL DEFAULT true,
    usage_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_templates_keyword_kind ON public.templates(keyword_slug, kind);
CREATE INDEX IF NOT EXISTS idx_templates_category_kind ON public.templates(category_slug, kind);

DROP TRIGGER IF EXISTS trigger_templates_updated_at ON public.templates;
CREATE TRIGGER trigger_templates_updated_at
    BEFORE UPDATE ON public.templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 9. Cover Templates (per-keyword dynamic covers + custom user uploads)
CREATE TABLE IF NOT EXISTS public.cover_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    keyword_slug TEXT NOT NULL,
    keyword_name TEXT NOT NULL,
    category_slug TEXT NOT NULL,
    name TEXT NOT NULL,
    style_key TEXT NOT NULL CHECK (style_key IN ('hero', 'split', 'spotlight', 'diagonal', 'sidebar', 'journal', 'badge', 'masthead', 'monograph', 'blueprint', 'dashboard', 'index', 'frame', 'quote-card', 'custom')),
    description TEXT NOT NULL DEFAULT '',
    image_path TEXT,
    image_url TEXT,
    default_cover_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_builtin BOOLEAN NOT NULL DEFAULT true,
    is_custom BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cover_templates_keyword ON public.cover_templates(keyword_slug, style_key);

DROP TRIGGER IF EXISTS trigger_cover_templates_updated_at ON public.cover_templates;
CREATE TRIGGER trigger_cover_templates_updated_at
    BEFORE UPDATE ON public.cover_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 10. Generated Projects (user-generated PPTs, Infographics & Covers)
CREATE TABLE IF NOT EXISTS public.generated_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    topic TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('ppt', 'infographic', 'cover')),
    keyword_slug TEXT NOT NULL,
    template_id UUID REFERENCES public.templates(id) ON DELETE SET NULL,
    template_slug TEXT,
    variant_key TEXT NOT NULL DEFAULT 'blocks-v2',
    theme_id UUID REFERENCES public.brand_themes(id) ON DELETE SET NULL,
    theme_key TEXT,
    cover_id UUID REFERENCES public.cover_templates(id) ON DELETE SET NULL,
    cover_mode TEXT NOT NULL DEFAULT 'dynamic' CHECK (cover_mode IN ('dynamic', 'custom', 'none')),
    aspect_ratio TEXT NOT NULL DEFAULT '4:5',
    canvas_width INT NOT NULL DEFAULT 1080 CHECK (canvas_width >= 200 AND canvas_width <= 4096),
    canvas_height INT NOT NULL DEFAULT 1350 CHECK (canvas_height >= 200 AND canvas_height <= 4096),
    slide_count INT NOT NULL DEFAULT 10 CHECK (slide_count >= 1 AND slide_count <= 20),
    branding_enabled BOOLEAN NOT NULL DEFAULT true,
    background_enabled BOOLEAN NOT NULL DEFAULT true,
    brand_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    input_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    exports JSONB NOT NULL DEFAULT '[]'::jsonb,
    post_id UUID REFERENCES public.posts(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_projects_created ON public.generated_projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generated_projects_keyword ON public.generated_projects(keyword_slug, kind);
CREATE INDEX IF NOT EXISTS idx_generated_projects_post ON public.generated_projects(post_id) WHERE post_id IS NOT NULL;

DROP TRIGGER IF EXISTS trigger_generated_projects_updated_at ON public.generated_projects;
CREATE TRIGGER trigger_generated_projects_updated_at
    BEFORE UPDATE ON public.generated_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cover_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_projects ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    CREATE POLICY "Public read templates" ON public.templates FOR SELECT TO anon, authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read brand_themes" ON public.brand_themes FOR SELECT TO anon, authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read cover_templates" ON public.cover_templates FOR SELECT TO anon, authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE POLICY "Service-managed generated_projects read" ON public.generated_projects FOR SELECT TO authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Seed example (replace placeholders at runtime; avoid committing personal handles or project URLs):
-- INSERT INTO brand_themes (
--     brand_key, handle, active_cover_style,
--     cover_bg_path, cover_bg_url,
--     spare_cover_bg_path, spare_cover_bg_url,
--     slide_bg_path, slide_bg_url,
--     theme_config
-- ) VALUES (
--     'default',
--     '<INSTAGRAM_HANDLE>',
--     'unified_warm_parchment_slide_bg',
--     'config/brand-theme/default/brand_cover_bg.png',
--     '<SUPABASE_PUBLIC_BUCKET_URL>/config/brand-theme/default/brand_cover_bg.png',
--     'config/brand-theme/default/spare_cover_ivory_globe_bg.png',
--     '<SUPABASE_PUBLIC_BUCKET_URL>/config/brand-theme/default/spare_cover_ivory_globe_bg.png',
--     'config/brand-theme/default/brand_slide_bg.png',
--     '<SUPABASE_PUBLIC_BUCKET_URL>/config/brand-theme/default/brand_slide_bg.png',
--     '{"canvas": {"format": "portrait_4_5", "width": 1080, "height": 1350}}'::jsonb
-- );
