import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const employeeName = searchParams.get('employeeName');

    let query = supabase
      .from('results')
      .select('*')
      .order('calculation_time', { ascending: false });

    if (city) {
      query = query.eq('city_name', city);
    }

    if (employeeName) {
      query = query.ilike('employee_name', `%${employeeName}%`);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('获取结果失败:', error);
    return NextResponse.json({ error: '获取结果失败' }, { status: 500 });
  }
}