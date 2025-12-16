import { NextResponse } from 'next/server';
import { checkSupabaseConnection } from '@/lib/supabase-wrapper';

export async function GET() {
  try {
    const supabase = checkSupabaseConnection();
    const { data, error } = await supabase
      .from('cities')
      .select('*')
      .order('city_name', { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('获取城市列表失败:', error);
    return NextResponse.json({ error: '获取城市列表失败' }, { status: 500 });
  }
}