import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl =
  "https://duqdyxkgnssfkztwfxse.supabase.co";

const supabaseKey =
  "sb_publishable_LJSXGEReOslu4yXwnzgWag_AYb8G8Pu";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

console.log("Supabase client initialized!");