import { supabase } from './supabase';

export function checkSupabaseConnection() {
  if (!supabase) {
    throw new Error('数据库连接失败：未配置 Supabase 环境变量');
  }
  return supabase;
}