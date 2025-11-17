'use client';

import React, { useEffect, useState } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import axios from 'axios';

interface ToiletData {
  floorToiletHeatmap: Array<{ floor: number; toiletIndex: number; usageCount: number }>;
  queuePrediction: Array<{ time: string; duration: number }>;
  tideUsageRate: Array<{ name: string; value: number }>;
}

interface TideScheme {
  convert_num: number;
  duration_hours: number;
  recovery_condition: string;
  message?: string;
}

interface AxiosError {
  isAxiosError: boolean;
  response?: {
    data: {
      detail?: string;
    };
  };
}

const AdminDashboard = () => {
  const [data, setData] = useState<ToiletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [femaleShortage, setFemaleShortage] = useState<number>(5);
  const [maleIdleRate, setMaleIdleRate] = useState<number>(0.4);
  const [tideScheme, setTideScheme] = useState<TideScheme | null>(null);
  const [generating, setGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tideTriggered] = useState<boolean>(false);
  const [showDemoGuide, setShowDemoGuide] = useState(false); // 控制演示解说浮窗显示

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/admin/get-real-data');
        setData(response.data as ToiletData);
        setLoading(false);
      } catch (error) {
        console.error('获取数据失败:', error);
        setLoading(false);
      }
    };

    fetchData();
    
    // 每30秒更新一次数据
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);


  useEffect(() => {
    if (!data) return;

    // 渲染楼层厕位热力图
    const heatmapChart = echarts.init(document.getElementById('heatmap-chart')!);
    const heatmapOption: EChartsOption = {
      title: {
        text: '楼层厕位热力图',
        textStyle: {
          color: '#333',
          fontSize: 16,
          fontWeight: 'bold'
        },
        left: 'center'
      },
      tooltip: {
        position: 'top',
        formatter: (params: echarts.TooltipComponentFormatterCallbackParams) => {
          if (Array.isArray(params)) {
            return '';
          }
          return `楼层: ${(params.data as number[])[1]}<br />厕位: ${(params.data as number[])[0]}<br />使用次数: ${(params.data as number[])[2]}`;
        }
      },
      grid: {
        height: '70%',
        top: '15%'
      },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 10 }, (_, i) => `厕位${i + 1}`),
        splitArea: {
          show: true
        },
        axisLabel: {
          color: '#666'
        }
      },
      yAxis: {
        type: 'category',
        data: Array.from({ length: 5 }, (_, i) => `楼层${i + 1}`),
        splitArea: {
          show: true
        },
        axisLabel: {
          color: '#666'
        }
      },
      visualMap: {
        min: 0,
        max: 50,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#f0f9ff', '#bae7ff', '#91d5ff', '#59bfff', '#2790d9']
        }
      },
      series: [{
        name: '使用次数',
        type: 'heatmap',
        data: data.floorToiletHeatmap.map(item => [item.toiletIndex, item.floor, item.usageCount]),
        label: {
          show: true
        },
        emphasis: {
          disabled: false
        }
      }]
    };
    heatmapChart.setOption(heatmapOption);

    // 渲染排队时长预测曲线
    const lineChart = echarts.init(document.getElementById('line-chart')!);
    const lineOption: EChartsOption = {
      title: {
        text: '排队时长预测曲线',
        textStyle: {
          color: '#333',
          fontSize: 16,
          fontWeight: 'bold'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: data.queuePrediction.map(item => item.time),
        boundaryGap: false,
        axisLabel: {
          color: '#666'
        }
      },
      yAxis: {
        type: 'value',
        name: '预计等待时间(分钟)',
        axisLabel: {
          color: '#666'
        }
      },
      series: [{
        data: data.queuePrediction.map(item => item.duration),
        type: 'line',
        smooth: true,
        symbolSize: 8,
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(85, 170, 255, 0.8)' },
            { offset: 1, color: 'rgba(85, 170, 255, 0.1)' }
          ])
        }
      }]
    };
    lineChart.setOption(lineOption);

    // 渲染潮汐厕位使用率饼图
    const pieChart = echarts.init(document.getElementById('pie-chart')!);
    const pieOption: EChartsOption = {
      title: {
        text: '潮汐厕位使用率',
        textStyle: {
          color: '#333',
          fontSize: 16,
          fontWeight: 'bold'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'horizontal',
        bottom: '5%',
        textStyle: {
          color: '#666'
        }
      },
      series: [
        {
          name: '使用率',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: data.tideUsageRate
        }
      ]
    };
    pieChart.setOption(pieOption);

    // 响应式调整图表大小
    const handleResize = () => {
      heatmapChart.resize();
      lineChart.resize();
      pieChart.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      heatmapChart.dispose();
      lineChart.dispose();
      pieChart.dispose();
    };
  }, [data]);

  const generateTideScheme = async () => {
    // 重置错误和结果
    setError(null);
    setTideScheme(null);
    
    // 参数验证
    if (femaleShortage < 0) {
      setError('女性厕位缺口不能为负数');
      return;
    }
    
    if (maleIdleRate < 0 || maleIdleRate > 1) {
      setError('男性空闲率应在0-1之间');
      return;
    }
    
    setGenerating(true);
    try {
      const response = await axios.post('/api/ai/generate-tide-scheme', {
        female_shortage: femaleShortage,
        male_idle_rate: maleIdleRate
      });
      
      setTideScheme(response.data as TideScheme);
    } catch (error: unknown) {
      console.error('生成调度方案失败:', error);
      if (error && (error as AxiosError).isAxiosError) {
        setError((error as AxiosError).response?.data?.detail || '生成调度方案失败，请稍后重试');
      } else {
        setError('生成调度方案失败，请稍后重试');
      }
      setTideScheme(null);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl font-semibold">加载中...</div>
      </div>
    );
  }

  // 模拟数据用于女性厕位专项看板
  const beforeOptimization = 12;
  const afterOptimization = 3;
  const reductionPercentage = Math.round(((beforeOptimization - afterOptimization) / beforeOptimization) * 100);
  const femaleUsageRateBefore = 60;
  const femaleUsageRateAfter = tideTriggered ? 90 : femaleUsageRateBefore;
  const maleTempUsageRate = tideTriggered ? 20 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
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
                  欢迎来到智慧厕所管理系统管理端大屏！这里展示了整个系统的实时数据和关键指标。
                </p>
                <p className="text-gray-700">
                  在女性厕位专项看板中，您可以看到女性厕位排队时长的优化效果。通过我们的AI潮汐调度算法，
                  可以动态调整男女厕位比例，将部分空闲的男厕位临时转换为女厕位，从而显著减少女性排队时间。
                </p>
                <p className="text-gray-700">
                  点击&quot;触发女性厕位潮汐调度&quot;按钮，可以看到女厕利用率从60%提升到90%，排队时间从12分钟减少到3分钟。
                </p>
                <p className="text-gray-700">
                  图表区域展示了楼层厕位热力图、排队时长预测曲线和潮汐厕位使用率，帮助您全面了解系统运行状态。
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

        {/* 主要内容区域 */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">智慧厕所管理系统</h1>
          <p className="text-gray-600">实时数据分析与监控面板</p>
        </header>

        {/* 女性厕位专项看板 */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 transition-all duration-300 hover:shadow-xl">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">女性厕位专项看板</h2>
          
          {/* 排队时长优化效果 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* 优化前卡片 */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 transform transition hover:scale-105">
              <h3 className="font-semibold text-red-700 mb-2">优化前排队时长</h3>
              <div className="flex items-end">
                <span className="text-3xl font-bold text-red-600 animate-count">{beforeOptimization}</span>
                <span className="ml-1 text-gray-600">分钟</span>
              </div>
              <div className="mt-2 bg-red-100 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: "80%" }}></div>
              </div>
            </div>
            {/* 优化后卡片 */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 transform transition hover:scale-105">
              <h3 className="font-semibold text-green-700 mb-2">优化后排队时长</h3>
              <div className="flex items-end">
                <span className="text-3xl font-bold text-green-600 animate-count">{afterOptimization}</span>
                <span className="ml-1 text-gray-600">分钟</span>
              </div>
              <div className="mt-2 bg-green-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: "20%" }}></div>
              </div>
              <p className="text-green-600 text-sm mt-2">↓ {reductionPercentage}%</p>
            </div>
          </div>

          {/* 潮汐调度利用率对比 */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <h3 className="font-semibold mb-3">潮汐调度前后利用率对比</h3>
            <div className="h-60">
              {/* 模拟ECharts图表容器 */}
              <div className="w-full h-full bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <p className="text-gray-500">女厕利用率：{femaleUsageRateBefore}% → {femaleUsageRateAfter}%</p>
                  <p className="text-gray-500">男厕临时调度占比：{maleTempUsageRate}%</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* 潮汐调度模拟按钮 */}
          <div className="mt-6 flex justify-center">
            <button 
              onClick={() => {
                localStorage.setItem('tideTriggered', 'true');
              }}
              className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600"
            >
              触发女性厕位潮汐调度
            </button>
          </div>
          
          {/* 调度后的动态数据 */}
          {localStorage.getItem('tideTriggered') === 'true' && (
            <div className="mt-2 text-green-600">
              调度生效：女厕利用率60%→90% | 男厕临时调度占比20%
            </div>
          )}
          
          {/* 模拟动画提示 */}
          {tideTriggered && (
            <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded-lg text-green-800 text-center animate-pulse">
              <p className="font-bold">潮汐调度已触发！</p>
              <p>2个男厕临时转为女厕，女厕利用率提升至90%</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 热力图卡片 */}
          <div className="bg-white rounded-2xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl">
            <div id="heatmap-chart" className="w-full h-80"></div>
          </div>

          {/* 折线图卡片 */}
          <div className="bg-white rounded-2xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl">
            <div id="line-chart" className="w-full h-80"></div>
          </div>
        </div>

        {/* 饼图卡片 */}
        <div className="bg-white rounded-2xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl mb-6">
          <div id="pie-chart" className="w-full h-96"></div>
        </div>

        {/* AI 潮汐调度方案区域 */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-800 mb-3">AI潮汐调度方案</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">女性厕位缺口</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                value={femaleShortage}
                onChange={(e) => setFemaleShortage(parseInt(e.target.value) || 0)}
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">男性空闲率(0-1)</label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                max="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                value={maleIdleRate}
                onChange={(e) => setMaleIdleRate(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
          <button 
            onClick={generateTideScheme}
            disabled={generating}
            className={`bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors transform hover:scale-105 ${generating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {generating ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                生成中...
              </span>
            ) : (
              '生成AI调度方案'
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        {tideScheme && tideScheme.convert_num > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-5 text-white transform transition-all duration-300 hover:scale-105">
              <h3 className="font-semibold mb-2">转换数量</h3>
              <p className="text-3xl font-bold">{tideScheme.convert_num} 个</p>
            </div>
            
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-5 text-white transform transition-all duration-300 hover:scale-105">
              <h3 className="font-semibold mb-2">持续时长</h3>
              <p className="text-3xl font-bold">{tideScheme.duration_hours} 小时</p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-5 text-white transform transition-all duration-300 hover:scale-105">
              <h3 className="font-semibold mb-2">恢复条件</h3>
              <p className="text-lg font-bold">{tideScheme.recovery_condition}</p>
            </div>
          </div>
        )}
        
        {tideScheme && tideScheme.convert_num === 0 && (
          <div className="mt-6 p-4 bg-yellow-100 rounded-lg text-yellow-800">
            <p className="font-bold">根据当前参数，AI建议不进行厕位转换</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 数据统计卡片 */}
          <div className="bg-white rounded-lg shadow-md p-5">
            <h3 className="font-semibold mb-2">总使用次数</h3>
            <p className="text-3xl font-bold text-blue-600">1,248</p>
            <p className="text-gray-500 mt-2">较昨日 +12%</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-5">
            <h3 className="font-semibold mb-2">平均等待时间</h3>
            <p className="text-3xl font-bold text-green-600">3.2 分钟</p>
            <p className="text-gray-500 mt-2">较上周 -8%</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-5">
            <h3 className="font-semibold mb-2">高峰时段</h3>
            <p className="text-3xl font-bold text-purple-600">11:00-13:00</p>
            <p className="text-gray-500 mt-2">使用频率最高</p>
          </div>
        </div>
      </div>
      
      {/* 页面底部 padding */}
      <div className="h-6" />
    </div>
  );
};

export default AdminDashboard;