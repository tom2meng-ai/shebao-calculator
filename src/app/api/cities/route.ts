import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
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