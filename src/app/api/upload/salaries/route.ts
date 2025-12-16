import { NextRequest, NextResponse } from 'next/server';
import { checkSupabaseConnection } from '@/lib/supabase-wrapper';
import { parseSalaryExcel } from '@/utils/excel';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: '请选择文件' }, { status: 400 });
    }

    // 获取文件数据
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 解析Excel文件
    const salaryData = await parseSalaryExcel(buffer);

    // 获取 Supabase 客户端
    const supabase = checkSupabaseConnection();

    // 获取城市映射
    const { data: cities } = await supabase.from('cities').select('id, city_name');
    const cityMap = new Map();
    cities?.forEach(city => {
      cityMap.set(city.city_name, city.id);
    });

    // 转换数据格式，添加city_id
    const salaries = salaryData.map(item => ({
      employee_id: item.employee_id,
      employee_name: item.employee_name,
      month: item.month,
      salary_amount: item.salary_amount,
      city_id: cityMap.get(item.city_name)
    })).filter(item => item.city_id); // 过滤掉找不到城市的记录

    // 清空现有数据
    await supabase.from('salaries').delete().neq('id', 0);

    // 插入新数据
    const { error } = await supabase.from('salaries').insert(salaries);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      message: `成功上传 ${salaries.length} 条工资数据`,
      count: salaries.length
    });
  } catch (error) {
    console.error('上传工资数据失败:', error);
    return NextResponse.json({ error: '上传失败' }, { status: 500 });
  }
}