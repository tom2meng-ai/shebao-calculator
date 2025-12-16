import { NextRequest, NextResponse } from 'next/server';
import { checkSupabaseConnection } from '@/lib/supabase-wrapper';
import { parseCityExcel } from '@/utils/excel';

export async function POST(request: NextRequest) {
  try {
    // 解析表单数据
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: '请选择文件' }, { status: 400 });
    }

    // 获取文件数据
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 解析Excel文件
    const cities = await parseCityExcel(buffer);

    // 获取 Supabase 客户端
    const supabase = checkSupabaseConnection();

    // 清空现有数据
    await supabase.from('cities').delete().neq('id', 0);

    // 插入新数据
    const { error } = await supabase.from('cities').insert(cities);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      message: `成功上传 ${cities.length} 条城市数据`,
      count: cities.length
    });
  } catch (error) {
    console.error('上传城市数据失败:', error);
    return NextResponse.json({ error: '上传失败' }, { status: 500 });
  }
}