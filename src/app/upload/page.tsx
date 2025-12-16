'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

export default function UploadPage() {
  const router = useRouter();
  const [cities, setCities] = useState<any[]>([]);
  const [uploadStatus, setUploadStatus] = useState<{
    cities: string;
    salaries: string;
    calculation: string;
  }>({
    cities: '',
    salaries: '',
    calculation: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const res = await fetch('/api/cities');
      const data = await res.json();
      setCities(data);
    } catch (error) {
      console.error('获取城市列表失败:', error);
    }
  };

  const handleFileUpload = async (type: 'cities' | 'salaries', file: File) => {
    setIsLoading(true);
    setUploadStatus(prev => ({ ...prev, [type]: '上传中...' }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`/api/upload/${type}`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setUploadStatus(prev => ({
          ...prev,
          [type]: data.message
        }));
        if (type === 'cities') {
          fetchCities(); // 刷新城市列表
        }
      } else {
        setUploadStatus(prev => ({
          ...prev,
          [type]: `错误: ${data.error}`
        }));
      }
    } catch (error) {
      setUploadStatus(prev => ({
        ...prev,
        [type]: '上传失败，请重试'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCalculate = async (cityId?: number, recalculate: boolean = false) => {
    setIsLoading(true);
    setUploadStatus(prev => ({ ...prev, calculation: recalculate ? '重新计算中...' : '增量计算中...' }));

    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ cityId, recalculate })
      });

      const data = await res.json();

      if (res.ok) {
        setUploadStatus(prev => ({
          ...prev,
          calculation: data.message
        }));
        // 如果有新结果，3秒后跳转到结果页面
        if (!data.alreadyCalculated && data.count > 0) {
          setTimeout(() => {
            router.push('/results');
          }, 3000);
        }
      } else {
        setUploadStatus(prev => ({
          ...prev,
          calculation: `错误: ${data.error}`
        }));
      }
    } catch (error) {
      setUploadStatus(prev => ({
        ...prev,
        calculation: '计算失败，请重试'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const downloadTemplate = (type: 'cities' | 'salaries') => {
    if (type === 'cities') {
      // 创建城市数据模板
      const template = [
        ['城市名称', '年份', '基数下限', '基数上限', '公司缴纳比例', '个人缴纳比例'],
        ['上海', '2024', '7310', '36549', '0.24', '0.105'],
        ['北京', '2024', '6720', '33891', '0.25', '0.10']
      ];

      const ws = XLSX.utils.aoa_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '城市标准');
      XLSX.writeFile(wb, '城市标准模板.xlsx');
    } else {
      // 创建工资数据模板
      const template = [
        ['员工工号', '员工姓名', '月份', '工资金额', '城市名称'],
        ['E001', '张三', '202401', '8000', '上海'],
        ['E002', '李四', '202401', '12000', '北京']
      ];

      const ws = XLSX.utils.aoa_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '工资数据');
      XLSX.writeFile(wb, '工资数据模板.xlsx');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">数据上传与管理</h1>
        <p className="text-gray-600 mt-2">上传城市标准和员工工资数据，执行社保计算</p>
      </div>

      {/* 城市数据上传 */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">城市标准数据</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              上传城市社保标准数据，包括基数上下限和缴纳比例
            </p>
            <button
              onClick={() => downloadTemplate('cities')}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
            >
              下载模板
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              id="cities-file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload('cities', file);
              }}
              className="hidden"
              disabled={isLoading}
            />
            <label
              htmlFor="cities-file"
              className="cursor-pointer flex flex-col items-center"
            >
              <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-gray-600">点击选择文件或拖拽到此处</span>
              <span className="text-sm text-gray-500 mt-1">支持 Excel 和 CSV 格式</span>
            </label>
          </div>

          {uploadStatus.cities && (
            <div className={`p-3 rounded-lg ${
              uploadStatus.cities.includes('成功')
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {uploadStatus.cities}
            </div>
          )}

          {/* 城市数据列表 */}
          {cities.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <h3 className="text-sm font-medium text-gray-900 mb-2">已上传的城市数据</h3>
              <div className="space-y-2">
                {cities.map(city => (
                  <div key={city.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div className="text-sm">
                      <span className="font-medium">{city.city_name}</span>
                      <span className="text-gray-500 ml-2">({city.year}年)</span>
                      <span className="text-gray-400 ml-2">
                        基数: {city.base_min}-{city.base_max}
                      </span>
                    </div>
                    <button
                      onClick={async () => {
                        if (window.confirm(`确定要删除 ${city.city_name} 的数据吗？`)) {
                          try {
                            const res = await fetch(`/api/cities/${city.id}`, {
                              method: 'DELETE'
                            });
                            const data = await res.json();
                            if (res.ok) {
                              alert('删除成功');
                              fetchCities();
                            } else {
                              alert(`删除失败: ${data.error}`);
                            }
                          } catch (error) {
                            alert('删除失败，请重试');
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      删除
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 工资数据上传 */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">员工工资数据</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              上传员工工资数据，系统将根据这些数据计算社保费用
            </p>
            <button
              onClick={() => downloadTemplate('salaries')}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
            >
              下载模板
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              id="salaries-file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload('salaries', file);
              }}
              className="hidden"
              disabled={isLoading}
            />
            <label
              htmlFor="salaries-file"
              className="cursor-pointer flex flex-col items-center"
            >
              <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-gray-600">点击选择文件或拖拽到此处</span>
              <span className="text-sm text-gray-500 mt-1">支持 Excel 和 CSV 格式</span>
            </label>
          </div>

          {uploadStatus.salaries && (
            <div className={`p-3 rounded-lg ${
              uploadStatus.salaries.includes('成功')
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {uploadStatus.salaries}
            </div>
          )}
        </div>
      </div>

      {/* 执行计算 */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">执行社保计算</h2>

        <div className="space-y-4">
          <p className="text-gray-600">
            选择要计算的城市，点击"增量计算"只计算新数据，点击"重新计算"会覆盖已有结果
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              id="city-select"
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              defaultValue="all"
            >
              <option value="all">所有城市</option>
              {cities.map(city => (
                <option key={city.id} value={city.id}>
                  {city.city_name} ({city.year})
                </option>
              ))}
            </select>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  const select = document.getElementById('city-select') as HTMLSelectElement;
                  const cityId = select.value === 'all' ? undefined : Number(select.value);
                  handleCalculate(cityId, false); // 增量计算
                }}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? '计算中...' : '增量计算'}
              </button>

              <button
                onClick={() => {
                  const select = document.getElementById('city-select') as HTMLSelectElement;
                  const cityId = select.value === 'all' ? undefined : Number(select.value);
                  handleCalculate(cityId, true); // 重新计算
                }}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? '计算中...' : '重新计算'}
              </button>
            </div>
          </div>

          <div className="text-sm text-gray-500 space-y-1">
            <p>• <strong>增量计算</strong>：只计算新上传的数据，保留已有的计算结果</p>
            <p>• <strong>重新计算</strong>：清空选定城市的所有结果，重新进行计算</p>
          </div>

          {uploadStatus.calculation && (
            <div className={`p-3 rounded-lg ${
              uploadStatus.calculation.includes('成功') || uploadStatus.calculation.includes('新增') || uploadStatus.calculation.includes('跳过')
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {uploadStatus.calculation}
              {(uploadStatus.calculation.includes('成功') || uploadStatus.calculation.includes('新增')) && (
                <span className="ml-2">即将跳转到结果页面...</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}