import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ynvxmnlnswkpankwgetw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inludnhtbmxuc3drcGFua3dnZXR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDcyOTA3NjksImV4cCI6MjA2Mjg2Njc2OX0.2fkg4YshTjeP3afzvl2jfWJ3mauQIPZN17sQxgKBhxE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Create a client that explicitly uses the api schema
export const supabaseApi = {
  from: (table: string) => supabase.schema('api').from(table),
  auth: supabase.auth,
  storage: supabase.storage,
  rpc: supabase.rpc,
  channel: supabase.channel,
  getChannels: supabase.getChannels,
  removeChannel: supabase.removeChannel,
  removeAllChannels: supabase.removeAllChannels
};