import { NextRequest, NextResponse } from 'next/server';
import { checkSupabaseConnection } from '@/lib/supabase-wrapper';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cityId } = await params;
    const supabase = checkSupabaseConnection();

    // 先检查是否有工资数据关联这个城市
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('id')
      .eq('city_id', cityId)
      .limit(1);

    if (salariesError) {
      throw salariesError;
    }

    if (salaries && salaries.length > 0) {
      return NextResponse.json(
        { error: '无法删除：该城市下还有工资数据，请先删除相关工资数据' },
        { status: 400 }
      );
    }

    // 删除该城市的计算结果
    // 先获取城市名称
    const { data: cityData } = await supabase
      .from('cities')
      .select('city_name')
      .eq('id', cityId)
      .single();

    if (cityData) {
      // 删除该城市的所有计算结果
      await supabase.from('results').delete().eq('city_name', cityData.city_name);
    }

    // 删除城市数据
    const { error: deleteError } = await supabase
      .from('cities')
      .delete()
      .eq('id', cityId);

    if (deleteError) {
      throw deleteError;
    }

    return NextResponse.json({ message: '城市数据删除成功' });
  } catch (error) {
    console.error('删除城市数据失败:', error);
    return NextResponse.json(
      { error: '删除失败' },
      { status: 500 }
    );
  }
}