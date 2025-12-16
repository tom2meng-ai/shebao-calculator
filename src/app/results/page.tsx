'use client';

import { useState, useEffect } from 'react';
import { exportToExcel, exportToCSV } from '@/utils/excel';

interface Result {
  id: number;
  employee_name: string;
  city_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
  personal_fee: number;
  calculation_time: string;
}

export default function ResultsPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [filteredResults, setFilteredResults] = useState<Result[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [searchName, setSearchName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterResults();
  }, [results, selectedCity, searchName]);

  const fetchData = async () => {
    try {
      // 获取结果数据
      const resultsRes = await fetch('/api/results');
      const resultsData = await resultsRes.json();

      // 获取城市列表
      const citiesRes = await fetch('/api/cities');
      const citiesData = await citiesRes.json();

      setResults(resultsData);

      // 提取城市名称列表
      const cityNames = [...new Set(resultsData.map((r: Result) => r.city_name))] as string[];
      setCities(cityNames);
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterResults = () => {
    let filtered = results;

    if (selectedCity !== 'all') {
      filtered = filtered.filter(r => r.city_name === selectedCity);
    }

    if (searchName) {
      filtered = filtered.filter(r =>
        r.employee_name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    setFilteredResults(filtered);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount);
  };

  const handleExport = (format: 'excel' | 'csv') => {
    const exportData = filteredResults.map(r => ({
      员工姓名: r.employee_name,
      城市: r.city_name,
      月平均工资: r.avg_salary,
      缴费基数: r.contribution_base,
      公司缴纳: r.company_fee,
      个人缴纳: r.personal_fee,
      总计: r.company_fee + r.personal_fee,
      计算时间: new Date(r.calculation_time).toLocaleString('zh-CN')
    }));

    if (format === 'excel') {
      exportToExcel(exportData, '社保计算结果');
    } else {
      exportToCSV(exportData, '社保计算结果');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">社保计算结果</h1>
        <p className="text-gray-600 mt-2">查看和管理所有员工的社保计算结果</p>
      </div>

      {/* 筛选和搜索 */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4 flex-1">
            {/* 城市筛选 */}
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">所有城市</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            {/* 姓名搜索 */}
            <input
              type="text"
              placeholder="搜索员工姓名"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 导出按钮 */}
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('excel')}
              className="px-4 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg hover:bg-green-100"
            >
              导出 Excel
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
            >
              导出 CSV
            </button>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="mt-4 pt-4 border-t flex gap-6 text-sm text-gray-600">
          <span>共 {filteredResults.length} 条记录</span>
          <span>公司总计: {formatCurrency(filteredResults.reduce((sum, r) => sum + r.company_fee, 0))}</span>
          <span>个人总计: {formatCurrency(filteredResults.reduce((sum, r) => sum + r.personal_fee, 0))}</span>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  员工姓名
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  城市
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  月平均工资
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  缴费基数
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  公司缴纳
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  个人缴纳
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  总计
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    暂无数据
                  </td>
                </tr>
              ) : (
                filteredResults.map((result) => (
                  <tr key={result.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {result.employee_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {result.city_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      {formatCurrency(result.avg_salary)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      {formatCurrency(result.contribution_base)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      {formatCurrency(result.company_fee)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      {formatCurrency(result.personal_fee)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                      {formatCurrency(result.company_fee + result.personal_fee)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}