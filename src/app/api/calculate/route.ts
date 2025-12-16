import { NextRequest, NextResponse } from 'next/server';
import { checkSupabaseConnection } from '@/lib/supabase-wrapper';
import { calculateSocialSecurity } from '@/utils/calculator';

export async function POST(request: NextRequest) {
  try {
    const { cityId, recalculate } = await request.json();

    // 获取 Supabase 客户端
    const supabase = checkSupabaseConnection();

    // 获取所有城市数据
    let { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('*');

    if (citiesError) {
      throw citiesError;
    }

    // 如果指定了城市，则过滤
    if (cityId && cities) {
      cities = cities.filter(city => city.id === cityId);
    }

    // 获取所有工资数据
    let { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*');

    if (salariesError) {
      throw salariesError;
    }

    // 如果指定了城市，则过滤工资数据
    if (cityId && salaries) {
      salaries = salaries.filter(salary => salary.city_id === cityId);
    }

    if (!cities || !salaries || cities.length === 0 || salaries.length === 0) {
      return NextResponse.json({ error: '没有找到数据，请先上传数据' }, { status: 400 });
    }

    // 计算社保
    const calculatedResults = calculateSocialSecurity(salaries, cities);

    // 添加时间戳
    const results = calculatedResults.map(r => ({
      ...r,
      calculation_time: new Date().toISOString()
    }));

    // 如果是重新计算，先清空该城市的所有结果
    if (recalculate) {
      if (cityId) {
        // 删除指定城市的所有结果
        await supabase.from('results').delete().eq('city_name', cities[0].city_name);
      } else {
        // 删除所有结果
        await supabase.from('results').delete().neq('id', 0);
      }
    } else {
      // 增量计算：只插入不存在的结果
      const { data: existingResults } = await supabase
        .from('results')
        .select('employee_name, city_name');

      const existingKeys = new Set(
        existingResults?.map(r => `${r.employee_name}-${r.city_name}`) || []
      );

      // 过滤掉已存在的结果
      const newResults = results.filter(r =>
        !existingKeys.has(`${r.employee_name}-${r.city_name}`)
      );

      if (newResults.length === 0) {
        return NextResponse.json({
          message: '所有数据已经计算过了',
          count: 0,
          alreadyCalculated: true
        });
      }

      // 只插入新的结果
      const { error: insertError } = await supabase.from('results').insert(newResults);

      if (insertError) {
        throw insertError;
      }

      return NextResponse.json({
        message: `新增计算 ${newResults.length} 条结果（跳过已存在的 ${results.length - newResults.length} 条）`,
        count: newResults.length,
        skipped: results.length - newResults.length
      });
    }

    // 如果是重新计算，插入所有结果
    const { error: insertError } = await supabase.from('results').insert(results);

    if (insertError) {
      throw insertError;
    }

    return NextResponse.json({
      message: `成功计算 ${results.length} 条结果`,
      count: results.length
    });
  } catch (error) {
    console.error('计算失败:', error);
    return NextResponse.json({ error: '计算失败' }, { status: 500 });
  }
}