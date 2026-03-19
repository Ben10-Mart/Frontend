create policy "Users can insert own data" on users for insert with check (auth.uid() = id);
create policy "Users can update own data" on users for update using (auth.uid() = id);
