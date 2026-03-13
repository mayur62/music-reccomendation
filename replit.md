# Workspace

## Overview

MoodTunes — an AI-Based Emotion-Aware Music Recommendation System built as a pnpm workspace monorepo using TypeScript. A Spotify-inspired dark music app that recommends songs based on detected emotion, listening behavior, and song similarity using the iTunes Search API.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TailwindCSS (artifacts/moodtunes)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **State management**: Zustand (music player state)
- **Animations**: Framer Motion
- **Music API**: iTunes Search API (no key required)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080, path /api)
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── emotion.ts      # Emotion detection logic
│   │       │   └── itunes.ts       # iTunes API client
│   │       └── routes/
│   │           ├── search.ts       # GET /search
│   │           ├── recommend.ts    # POST /recommend
│   │           ├── behavior.ts     # POST /progress
│   │           ├── history.ts      # GET /history, GET /liked, POST /liked
│   │           └── playlists.ts    # CRUD /playlists
│   └── moodtunes/          # React frontend (port 23753, path /)
│       └── src/
│           ├── components/
│           │   ├── layout/
│           │   │   ├── sidebar.tsx     # Left sidebar navigation
│           │   │   └── player.tsx      # Bottom music player bar
│           │   └── shared/
│           │       ├── emotion-badge.tsx  # Colored emotion pill
│           │       ├── song-card.tsx      # Grid song card
│           │       └── song-row.tsx       # List song row
│           ├── hooks/
│           │   └── use-music-api.ts   # API hooks and mutations
│           ├── pages/
│           │   ├── home.tsx
│           │   ├── search.tsx
│           │   ├── library.tsx
│           │   ├── liked.tsx
│           │   └── playlist-detail.tsx
│           ├── store/
│           │   └── player.ts         # Zustand player store
│           └── lib/
│               └── session.ts        # Session ID management (localStorage)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── songs.ts
│           ├── history.ts
│           ├── liked_songs.ts
│           └── playlists.ts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

- **songs**: id, itunesId, title, artist, genre, emotion, artworkUrl, previewUrl, durationMs
- **history**: id, sessionId, songId, playPercentage, playedAt
- **liked_songs**: sessionId, songId, likedAt (composite PK)
- **playlists**: id, sessionId, name, createdAt
- **playlist_songs**: playlistId, songId, addedAt (composite PK)

## Emotion Detection Logic

Emotion is detected from song title keywords and genre mapping:
- Pop → Happy | Rock → Angry | Classical/Jazz → Calm | Acoustic/Folk/Blues → Sad | EDM/Dance/Hip-Hop → Excited

## Recommendation Rules

- **Full listen (≥90%)**: Same genre/emotion/artist
- **Partial listen (30-60%)**: Same emotion, different artist
- **Skip (≤20%)**: Shift to a different emotion category

## API Endpoints

- `GET /api/search?term=` — Search iTunes, save songs, detect emotion
- `POST /api/recommend` — Get recommendations by emotion + behavior
- `POST /api/progress` — Track play percentage
- `GET /api/history` — Recently played
- `GET /api/liked` / `POST /api/liked` — Like/unlike songs
- `GET /api/playlists` / `POST /api/playlists` — Playlist CRUD
- `GET/DELETE /api/playlists/:id` — Playlist detail/delete
- `POST/DELETE /api/playlists/:id/songs` — Playlist song management

## Key Commands

- `pnpm run typecheck` — Full typecheck
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API client from OpenAPI spec
- `pnpm --filter @workspace/db run push` — Push DB schema changes
- `pnpm --filter @workspace/api-server run dev` — Start API server
- `pnpm --filter @workspace/moodtunes run dev` — Start frontend
