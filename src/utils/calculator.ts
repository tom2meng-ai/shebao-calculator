import { City, Salary, Result } from '@/types';

interface SalaryWithCity extends Salary {
  city: City;
}

export function calculateSocialSecurity(salaries: Salary[], cities: City[]): Omit<Result, 'id' | 'calculation_time'>[] {
  // 创建一个Map来快速查找城市信息
  const cityMap = new Map<number, City>();
  cities.forEach(city => {
    cityMap.set(city.id, city);
  });

  // 将salary数据与city数据合并
  const salariesWithCity: SalaryWithCity[] = salaries.map(salary => ({
    ...salary,
    city: cityMap.get(salary.city_id)!
  })).filter(s => s.city); // 过滤掉没有对应城市的工资记录

  // 按员工姓名和城市分组，计算年度月平均工资
  const employeeGroups = new Map<string, SalaryWithCity[]>();

  salariesWithCity.forEach(salary => {
    // 从month字段提取年份
    const year = salary.month.substring(0, 4);
    const key = `${salary.employee_name}-${salary.city.city_name}-${year}`;

    if (!employeeGroups.has(key)) {
      employeeGroups.set(key, []);
    }
    employeeGroups.get(key)!.push(salary);
  });

  // 计算每个员工的平均工资和社保费用
  const results: Omit<Result, 'id' | 'calculation_time'>[] = [];

  employeeGroups.forEach((groupSalaries, key) => {
    const [employeeName, cityName] = key.split('-');
    const city = groupSalaries[0].city;

    // 计算年度月平均工资
    const totalSalary = groupSalaries.reduce((sum, s) => sum + s.salary_amount, 0);
    const avgSalary = totalSalary / groupSalaries.length;

    // 确定缴费基数
    let contributionBase: number;
    if (avgSalary < city.base_min) {
      contributionBase = city.base_min;
    } else if (avgSalary > city.base_max) {
      contributionBase = city.base_max;
    } else {
      contributionBase = avgSalary;
    }

    // 计算公司和个人的缴费金额
    const companyFee = contributionBase * city.corporate_rate;
    const personalFee = contributionBase * city.personal_rate;

    // 添加到结果列表
    results.push({
      employee_name: employeeName,
      city_name: cityName,
      avg_salary: Math.round(avgSalary * 100) / 100, // 保留2位小数
      contribution_base: Math.round(contributionBase * 100) / 100,
      company_fee: Math.round(companyFee * 100) / 100,
      personal_fee: Math.round(personalFee * 100) / 100
    });
  });

  return results;
}