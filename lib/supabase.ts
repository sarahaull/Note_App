import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://phaavtefnehpfjqmlyfs.supabase.co";

const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoYWF2dGVmbmVocGZqcW1seWZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3NzY1NDgsImV4cCI6MjEwMjM1MjU0OH0.7WG8fE6-UskSqVCcDO7qWNWF2L86wYiRAwLVKyi67yg";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);