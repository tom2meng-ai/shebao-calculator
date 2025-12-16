'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [stats, setStats] = useState({
    employeeCount: 0,
    cityCount: 0,
    lastCalculationTime: '-'
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // 获取城市数量
      const citiesRes = await fetch('/api/cities');
      const cities = await citiesRes.json();

      // 获取结果数量和最新计算时间
      const resultsRes = await fetch('/api/results');
      const results = await resultsRes.json();

      setStats({
        employeeCount: results.length,
        cityCount: cities.length,
        lastCalculationTime: results.length > 0
          ? new Date(results[0].calculation_time).toLocaleString('zh-CN')
          : '-'
      });
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  const features = [
    {
      title: '数据上传',
      description: '上传城市标准和员工工资数据',
      href: '/upload',
      icon: (
        <svg className="h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
      bgColor: 'bg-blue-50',
      hoverBgColor: 'hover:bg-blue-100'
    },
    {
      title: '结果查询',
      description: '查看社保计算结果',
      href: '/results',
      icon: (
        <svg className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      bgColor: 'bg-green-50',
      hoverBgColor: 'hover:bg-green-100'
    }
  ];

  return (
    <div className="space-y-8">
      {/* 头部介绍 */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          社保缴纳计算器
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          根据不同城市的社保标准，快速计算公司和员工应缴纳的社保费用
        </p>
      </div>

      {/* 数据概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-3xl font-bold text-gray-900">{stats.employeeCount}</div>
          <div className="text-sm text-gray-600 mt-1">员工数量</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-3xl font-bold text-gray-900">{stats.cityCount}</div>
          <div className="text-sm text-gray-600 mt-1">城市数量</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-lg font-semibold text-gray-900 truncate">{stats.lastCalculationTime}</div>
          <div className="text-sm text-gray-600 mt-1">最新计算时间</div>
        </div>
      </div>

      {/* 功能卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {features.map((feature) => (
          <Link
            key={feature.title}
            href={feature.href}
            className={`group ${feature.bgColor} ${feature.hoverBgColor} p-8 rounded-2xl transition-all duration-300 hover:shadow-lg hover:scale-105`}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              {feature.icon}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{feature.title}</h2>
                <p className="text-gray-600 mt-2">{feature.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 使用说明 */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">使用说明</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-600">
          <li>点击"数据上传"，上传城市标准和员工工资数据</li>
          <li>在上传页面点击"执行计算"，系统将自动计算所有员工的社保费用</li>
          <li>点击"结果查询"，查看详细的计算结果</li>
          <li>可以导出计算结果为Excel或CSV格式</li>
        </ol>
      </div>
    </div>
  );
}
