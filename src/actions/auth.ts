'use server';

import { createClient } from "@/supabase/server";

// Optional: export a type you can reuse in the page component
export type LatestUser = {
  id: string;
  email: string | null;
  date: string | null;
};

export const authenticate = async (email: string, password: string): Promise<void> => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
};

// CHANGED: removed any. Type the returned rows from Supabase and map cleanly.
type DbUserRow = {
  id: string;
  email: string | null;
  created_at: string | null;
};

export const getLatestUsers = async (): Promise<LatestUser[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('users')
    .select('id, email, created_at')
    .order('created_at', { ascending: false })
    .limit(5)
    // CHANGED: tell TS what we expect
    .returns<DbUserRow[]>();

  if (error) {
    // CHANGED: fix template string
    console.error(`Error fetching latest users: ${error.message}`);
    return [];
  }

  return (data ?? []).map((user) => ({
    id: user.id,
    email: user.email,
    date: user.created_at,
  }));
};