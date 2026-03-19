-- USERS TABLE
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text not null,
  avatar_url text,
  trust_score numeric default 5.0,
  total_ratings int default 0,
  is_banned boolean default false,
  is_admin boolean default false,
  created_at timestamptz default now()
);

alter table users enable row level security;
create policy "Users can read own data" on users for select using (auth.uid() = id);
create policy "Admin can read all users" on users for select using (
  exists (select 1 from users where id = auth.uid() and is_admin = true)
);

-- LISTINGS TABLE
create table listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references users(id) on delete cascade,
  title text not null,
  description text not null,
  price numeric not null check (price >= 0),
  category text not null,
  condition text not null check (condition in ('New', 'Like New', 'Good', 'Fair')),
  images text[] default '{}',
  is_free boolean generated always as (price = 0) stored,
  status text default 'active' check (status in ('active', 'sold', 'removed')),
  view_count int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table listings enable row level security;
create policy "Anyone can read active listings" on listings for select using (status = 'active');
create policy "Sellers can read own listings" on listings for select using (auth.uid() = seller_id);
create policy "Sellers can update own listings" on listings for update using (auth.uid() = seller_id);
create policy "Sellers can insert listings" on listings for insert with check (auth.uid() = seller_id);
create policy "Sellers can delete own listings" on listings for delete using (auth.uid() = seller_id);

-- LOST AND FOUND TABLE
create table lost_found (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid references users(id) on delete cascade,
  type text not null check (type in ('lost', 'found')),
  item_name text not null,
  description text not null,
  location_hint text,
  images text[] default '{}',
  is_resolved boolean default false,
  contact_via_chat boolean default true,
  created_at timestamptz default now()
);

alter table lost_found enable row level security;
create policy "Anyone can read lost and found" on lost_found for select using (true);
create policy "Users can insert lost and found" on lost_found for insert with check (auth.uid() = posted_by);
create policy "Users can update own lost and found" on lost_found for update using (auth.uid() = posted_by);

-- CHAT ROOMS TABLE
create table chat_rooms (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  buyer_id uuid references users(id) on delete cascade,
  seller_id uuid references users(id) on delete cascade,
  status text default 'open' check (status in ('open', 'closed', 'deal_done')),
  created_at timestamptz default now(),
  unique(listing_id, buyer_id)
);

alter table chat_rooms enable row level security;
create policy "Participants can read chat rooms" on chat_rooms for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Buyers can insert chat rooms" on chat_rooms for insert with check (auth.uid() = buyer_id);
create policy "Participants can update chat rooms" on chat_rooms for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

-- MESSAGES TABLE
create table messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references chat_rooms(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table messages enable row level security;
create policy "Participants can read messages" on messages for select using (
  exists (select 1 from chat_rooms where id = room_id and (buyer_id = auth.uid() or seller_id = auth.uid()))
);
create policy "Participants can insert messages" on messages for insert with check (
  exists (select 1 from chat_rooms where id = room_id and (buyer_id = auth.uid() or seller_id = auth.uid()))
  and sender_id = auth.uid()
);

-- RATINGS TABLE
create table ratings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references chat_rooms(id) on delete cascade,
  rater_id uuid references users(id),
  rated_user_id uuid references users(id),
  score int check (score between 1 and 5),
  created_at timestamptz default now(),
  unique(room_id, rater_id)
);

alter table ratings enable row level security;
create policy "Anyone can read ratings" on ratings for select using (true);
create policy "Users can insert ratings" on ratings for insert with check (auth.uid() = rater_id);

-- REPORTS TABLE
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references users(id),
  reported_listing_id uuid references listings(id),
  reported_user_id uuid references users(id),
  reason text not null,
  details text,
  status text default 'pending' check (status in ('pending', 'reviewed', 'resolved')),
  created_at timestamptz default now()
);

alter table reports enable row level security;
create policy "Reporters can read own reports" on reports for select using (auth.uid() = reporter_id);
create policy "Users can insert reports" on reports for insert with check (auth.uid() = reporter_id);

-- LOST_FOUND CHAT ROOMS
create table lf_chat_rooms (
  id uuid primary key default gen_random_uuid(),
  lf_post_id uuid references lost_found(id) on delete cascade,
  requester_id uuid references users(id) on delete cascade,
  poster_id uuid references users(id) on delete cascade,
  status text default 'open',
  created_at timestamptz default now(),
  unique(lf_post_id, requester_id)
);

alter table lf_chat_rooms enable row level security;
create policy "Participants can read lf chat rooms" on lf_chat_rooms for select using (auth.uid() = requester_id or auth.uid() = poster_id);
create policy "Requesters can insert lf chat rooms" on lf_chat_rooms for insert with check (auth.uid() = requester_id);
create policy "Participants can update lf chat rooms" on lf_chat_rooms for update using (auth.uid() = requester_id or auth.uid() = poster_id);

create table lf_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references lf_chat_rooms(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table lf_messages enable row level security;
create policy "Participants can read lf messages" on lf_messages for select using (
  exists (select 1 from lf_chat_rooms where id = room_id and (requester_id = auth.uid() or poster_id = auth.uid()))
);
create policy "Participants can insert lf messages" on lf_messages for insert with check (
  exists (select 1 from lf_chat_rooms where id = room_id and (requester_id = auth.uid() or poster_id = auth.uid()))
  and sender_id = auth.uid()
);

-- NOTIFICATIONS TABLE
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text not null,
  message text not null,
  link text,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table notifications enable row level security;
create policy "Users can read own notifications" on notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on notifications for update using (auth.uid() = user_id);

-- Storage bucket (Assuming 'listings' bucket)
insert into storage.buckets (id, name, public) values ('listings', 'listings', true);
create policy "Anyone can read listings media" on storage.objects for select using (bucket_id = 'listings');
create policy "Authenticated users can upload listings media" on storage.objects for insert with check (bucket_id = 'listings' and auth.role() = 'authenticated');
create policy "Users can delete own listings media" on storage.objects for delete using (bucket_id = 'listings' and auth.role() = 'authenticated');

-- REALTIME PUBLICATION SETUP
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table lf_messages;
alter publication supabase_realtime add table chat_rooms;

-- TRIGGER: Automatically create notification when a message is sent
create or replace function notify_new_message()
returns trigger as $$
declare
  recipient_id uuid;
  listing_title text;
begin
  select 
    case when buyer_id = NEW.sender_id then seller_id else buyer_id end into recipient_id
  from chat_rooms where id = NEW.room_id;

  select title into listing_title from listings 
  where id = (select listing_id from chat_rooms where id = NEW.room_id);

  insert into notifications (user_id, type, message, link)
  values (
    recipient_id, 
    'NEW_MESSAGE', 
    'New message regarding "' || listing_title || '"', 
    '/listing/' || (select listing_id from chat_rooms where id = NEW.room_id) || '/chat'
  );
  return NEW;
end;
$$ language plpgsql security definer;

drop trigger if exists on_new_message on messages;
create trigger on_new_message
  after insert on messages
  for each row execute function notify_new_message();
