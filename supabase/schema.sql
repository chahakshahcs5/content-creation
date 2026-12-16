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
    alt_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    instagram_post_id TEXT,
    instagram_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- Trigger to auto-update updated_at on posts
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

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

-- 5. Create Storage Bucket (content-creation)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('content-creation', 'content-creation', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 6. Storage Security Policies for content-creation bucket
-- Allow public read access to media
DO $$ BEGIN
    CREATE POLICY "Public Media Read" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'content-creation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Allow upload
DO $$ BEGIN
    CREATE POLICY "Allow Media Upload" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'content-creation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Allow update
DO $$ BEGIN
    CREATE POLICY "Allow Media Update" 
    ON storage.objects FOR UPDATE 
    USING (bucket_id = 'content-creation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Allow delete
DO $$ BEGIN
    CREATE POLICY "Allow Media Delete" 
    ON storage.objects FOR DELETE 
    USING (bucket_id = 'content-creation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
