<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Narration - Community Audiobook Vault

A real-time, community-driven audiobook discovery engine with voting and iTunes integration.

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   - Copy `.env.example` to `.env`
   - Fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, and `VITE_AMAZON_AFFILIATE_TAG`.

3. **Supabase Schema**:
   - Run the SQL in `schema.sql` (found in the root directory) in your Supabase SQL Editor to set up tables, views, and RLS policies.

4. **Run Dev Server**:
   ```bash
   npm run dev
   ```

## Features
- **Real-time Voting**: Live updates via Supabase Postgres changes.
- **iTunes Search**: Fetches high-quality metadata and 600x600 cover art.
- **Amazon Affiliate**: Automatic affiliate search link generation.
- **Duplicate Prevention**: Intelligently handles existing entries by routing to voting.
