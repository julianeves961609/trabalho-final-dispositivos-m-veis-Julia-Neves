import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wkosdqvqyguhireeeblp.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indrb3NkcXZxeWd1aGlyZWVlYmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMTAxNDksImV4cCI6MjA5Njc4NjE0OX0.9VYJsE359Q3y10m2qdF7epubTSTcf_8Ya3KiG2gWOiM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})