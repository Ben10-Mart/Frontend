# Ben10 Mart
The official campus marketplace exclusively for Bennett University students. Designed with a privacy-first approach to buy, sell, and return lost items anonymously on campus.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Copy `.env.local.example` to `.env.local` and add your Supabase credentials:
   ```bash
   cp .env.local.example .env.local
   ```
   > Generate keys from your Supabase dashboard (Project Settings -> API).

3. **Database Schema Setup**
   The application requires several tables, functions, and RLS policies for strict anonymity.
   - Run the SQL chunks inside `supabase/migrations/00_init.sql` and `01_auth_policies.sql` sequentially in your Supabase SQL Editor to set up the schema, policies, and storage.

4. **Run the Application**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack
- Next.js 14 App Router
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL, Auth, Realtime, Storage)
- Vercel Deployment

*Built for Bennett University.*
