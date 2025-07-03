import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.SUPABASE_URL || "url";
const supabaseKey = process.env.SUPABASE_KEY || "key";
const supabase = createClient(supabaseUrl, supabaseKey);
export { supabase };
