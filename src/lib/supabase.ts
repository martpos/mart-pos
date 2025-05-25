import { createClient } from "@supabase/supabase-js";
const supabaseUrl = "https://vsbmwqvfjikwjcrcmvab.supabase.co";
const supabaseKey = process.env.SUPABASE_KEY || "KEY";
const supabase = createClient(supabaseUrl, supabaseKey);
export { supabase };
