'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const UserHomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showDemoGuide, setShowDemoGuide] = useState(false); // 控制演示解说浮窗显示
  
  // 轮播图数据
  const slides = [
    {
      id: 1,
      title: '女性排队现状',
      description: '长队等候，浪费宝贵时间',
    },
    {
      id: 2,
      title: '使用本系统后',
      description: '快速通行，节省时间',
    }
  ];

  // 自动轮播
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      {/* 演示解说按钮 */}
      <button
        onClick={() => setShowDemoGuide(true)}
        className="fixed top-4 right-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-full shadow-lg hover:from-purple-600 hover:to-indigo-700 z-50 transition-all duration-300"
      >
        演示解说
      </button>

      {/* 演示解说浮窗 */}
      {showDemoGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 relative">
            <button
              onClick={() => setShowDemoGuide(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">演示解说</h3>
            <div className="prose prose-lg">
              <p className="text-gray-700">
                欢迎来到智慧厕所引导系统用户主页！这里展示了系统的核心功能和改善效果。
              </p>
              <p className="text-gray-700">
                通过对比展示，您可以看到使用本系统前后的显著差异。女性厕位排队时间从12分钟减少到3分钟，
                利用率从60%提升到90%，大大改善了用户体验。
              </p>
              <p className="text-gray-700">
                我们的AI潮汐调度技术能够动态调整男女厕位比例，在高峰期将部分空闲的男厕位临时转换为女厕位，
                有效缓解女性排队问题。
              </p>
              <p className="text-gray-700">
                点击下方的数据卡片可以查看管理端的详细数据大屏。
              </p>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowDemoGuide(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto p-4">
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">智慧厕所引导系统</h1>
          <p className="text-gray-600">为您提供便捷的如厕指引服务</p>
        </header>

        {/* 焦点图轮播 */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 transition-all duration-300 hover:shadow-xl">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">改善前后对比</h2>
          
          <div className="relative overflow-hidden rounded-xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {slides.map((slide) => (
                <div key={slide.id} className="w-full flex-shrink-0">
                  <div className="flex flex-col md:flex-row items-center">
                    <div className="md:w-1/2 p-4">
                      <h3 className="text-xl font-bold mb-2">{slide.title}</h3>
                      <p className="text-gray-600">{slide.description}</p>
                    </div>
                    <div className="md:w-1/2 p-4">
                      <div className="w-full h-60 bg-gray-100 rounded-lg flex flex-col justify-center items-center p-4">
                        <div className="text-xl font-bold text-red-600 mb-2">优化前：女性厕位长队等待</div>
                        <div className="w-80 h-20 bg-red-100 border border-red-300 rounded flex items-center justify-center mb-4">
                          <span>排队时长：12分钟 | 厕位利用率：60%</span>
                        </div>
                        <div className="text-xl font-bold text-green-600 mb-2">优化后：AI潮汐调度生效</div>
                        <div className="w-80 h-20 bg-green-100 border border-green-300 rounded flex items-center justify-center">
                          <span>排队时长：3分钟 | 厕位利用率：90%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* 轮播指示器 */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full ${
                    currentSlide === index ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
          
          {/* 主题说明文字 */}
          <div className="mt-4 text-center text-gray-700">
            <p>通过AI潮汐调度，临时将2个男厕转为女厕，快速缓解女性排队压力</p>
          </div>
        </div>

        {/* 3个角色入口卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          {/* 普通用户入口-淡粉主题 */}
          <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 text-center hover:shadow-md transition-shadow">
            <h3 className="font-bold text-pink-600">普通用户</h3>
            <p className="text-sm text-gray-600 mb-3">语音问厕·实时排队</p>
            <a href="/toilet/nlp-query" className="text-blue-500">进入→</a>
          </div>
          {/* 特殊人群入口-淡黄主题 */}
          <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100 text-center hover:shadow-md transition-shadow">
            <h3 className="font-bold text-yellow-600">特殊人群</h3>
            <p className="text-sm text-gray-600 mb-3">无障碍·母婴专属</p>
            <a href="/special-user/barrier-free" className="text-blue-500">进入→</a>
          </div>
          {/* 工作人员入口-淡蓝主题 */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 text-center hover:shadow-md transition-shadow">
            <h3 className="font-bold text-blue-600">工作人员</h3>
            <p className="text-sm text-gray-600 mb-3">管理·保洁任务</p>
            <a href="/admin/dashboard" className="text-blue-500">进入→</a>
          </div>
        </div>

        {/* 数据卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-6">
          <Link href="/admin/dashboard" className="block">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl shadow-lg p-6 text-white transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
              <h3 className="text-xl font-semibold mb-2">系统成效展示</h3>
              <p className="text-2xl font-bold">本系统已帮助XX商场女性厕位排队时长下降40%</p>
              <p className="text-purple-100 mt-2">点击查看详细数据</p>
            </div>
          </Link>
        </div>

        <div className="text-center text-gray-500 text-sm mt-8">
          <p>© 2025 智慧厕所管理系统 - 为您提供更好的如厕体验</p>
        </div>
      </div>
    </div>
  );
};

export default UserHomePage;