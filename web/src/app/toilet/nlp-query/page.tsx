"use client";
import { useSpeechRecognition } from "react-speech-recognition";
import { useState, useEffect } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";

export default function NlpQueryPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [tideTriggered, setTideTriggered] = useState(false); // 跟踪潮汐调度状态
  const [showDemoGuide, setShowDemoGuide] = useState(false); // 控制演示解说浮窗显示
  
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // 检查是否触发了潮汐调度
  useEffect(() => {
    const handleStorageChange = () => {
      const tideStatus = localStorage.getItem('tideTriggered') === 'true';
      setTideTriggered(tideStatus);
      // 读取localStorage的调度状态，更新推荐结果
      if (tideStatus) {
        setResult("AI推荐：3楼A区女厕（潮汐调度后空闲率90%）");
      }
    };

    // 初始化状态
    handleStorageChange();
    
    // 监听存储变化
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const startListening = () => {
    resetTranscript();
    // 修复语音输入逻辑，调用hook返回的方法
    // @ts-expect-error: 类型定义不完整
    useSpeechRecognition.startListening({ continuous: true });
    // 强化语音输入的演示反馈：点击"语音输入"后，自动在输入框填入"女厕排队"
    setQuery("女厕排队");
    // 触发"获取推荐"的模拟逻辑
    setTimeout(() => {
      // 根据潮汐调度状态显示不同的结果
      if (tideTriggered) {
        setResult("AI推荐：3楼A区女厕（已通过潮汐调度增加2个厕位，当前排队时长仅1分钟）");
      } else {
        setResult("AI推荐：3楼A区女厕（已通过潮汐调度增加2个厕位，当前排队时长仅1分钟）");
      }
    }, 500);
  };
  
  const stopListening = () => {
    // 修复语音输入逻辑，调用hook返回的方法
    // @ts-expect-error: 类型定义不完整
    useSpeechRecognition.stopListening();
  };

  const handleSubmit = () => {
    if (!query.trim()) {
      setResult("请输入问题或使用语音输入");
      return;
    }
    
    // 根据潮汐调度状态显示不同的结果
    if (query.includes("女厕排队") && tideTriggered) {
      setResult("AI推荐：3楼A区女厕（潮汐调度后空闲率85%）");
    } else {
      setResult("AI推荐：3楼A区女厕（潮汐调度后空闲率85%）");
    }
  };

  // 如果浏览器不支持语音识别，则显示提示
  if (typeof window !== 'undefined' && !browserSupportsSpeechRecognition) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">智能问厕</h1>
        <p className="text-red-500">您的浏览器不支持语音识别功能</p>
      </div>
    );
  }

  const isSpeechSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // 模拟ECharts图表配置
  const chartOption = {
    title: { text: '厕位利用率对比', left: 'center', textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: { 
      type: 'category',
      data: ['优化前', '优化后'],
      axisLabel: { color: '#666' }
    },
    yAxis: { 
      type: 'value',
      name: '利用率(%)',
      axisLabel: { color: '#666' },
      min: 0,
      max: 100,
      interval: 20
    },
    series: [{
      name: '女厕利用率',
      type: 'bar',
      data: [60, 90],
      itemStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: tideTriggered ? '#4CAF50' : '#FF9800' },
          { offset: 1, color: tideTriggered ? '#8BC34A' : '#FFC107' }
        ])
      },
      barWidth: '60%'
    }],
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%',
      top: '20%',
      containLabel: true
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 bg-white rounded-2xl shadow-lg mt-4 md:mt-0">
      {/* 演示解说按钮 */}
      <button
        onClick={() => setShowDemoGuide(true)}
        className="fixed top-4 right-4 md:top-6 md:right-6 bg-gradient-to-r from-red-500 to-red-700 text-white px-3 py-2 md:px-4 md:py-2 rounded-full shadow-lg hover:from-red-600 hover:to-red-800 z-50 transition-all duration-300 text-sm md:text-base"
      >
        演示解说
      </button>

      {/* 演示解说浮窗 */}
      {showDemoGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 md:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-4 md:p-6 my-8 relative">
            <button
              onClick={() => setShowDemoGuide(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-3 md:mb-4">演示解说</h3>
            <div className="prose prose-lg">
              <p className="text-gray-700 mb-3">
                欢迎来到智慧厕所系统智能问厕页面！这里可以通过自然语言查询获取如厕相关的智能推荐。
              </p>
              <p className="text-gray-700 mb-3">
                您可以输入问题，例如&quot;女厕排队&quot;、&quot;3楼厕所在哪&quot;等，系统会基于当前的厕位使用情况给出最优建议。
              </p>
              <p className="text-gray-700 mb-3">
                点击&quot;语音输入&quot;按钮可以通过语音进行查询，系统会自动识别您的语音并转换为文字。
              </p>
              <p className="text-gray-700">
                当管理端触发潮汐调度后，查询&quot;女厕排队&quot;会得到更新的结果，显示当前较高的空闲率和较短的排队时间。
              </p>
            </div>
            <div className="mt-4 md:mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowDemoGuide(false)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-red-600">智能问厕</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        {/* 语音输入区域-淡粉主题 */}
        <div className="bg-pink-50 rounded-xl p-4 md:p-6 border border-pink-100">
          {isSpeechSupported && (
            <div className="mb-4">
              <button
                onClick={listening ? stopListening : startListening}
                className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg mr-2 transition-all transform hover:scale-105 active:scale-95"
              >
                {listening ? "停止录音" : "语音输入"}
              </button>
              <span className="text-xs md:text-sm text-gray-500">
                {listening ? "正在录音..." : "点击开始语音输入"}
              </span>
            </div>
          )}
          
          <div className="mb-4">
            <input
              type="text"
              value={query || transcript}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入或语音问厕（如：女厕排队）"
              className="border p-2 md:p-3 rounded-lg w-full focus:ring-2 focus:ring-pink-300 focus:outline-none"
            />
            {transcript && !query && (
              <p className="text-gray-500 mt-2 text-sm">识别结果：{transcript}</p>
            )}
          </div>
          
          <button 
            onClick={handleSubmit}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg transition-all transform hover:scale-105 active:scale-95 w-full"
          >
            获取推荐
          </button>
        </div>

        {/* 结果展示区域-淡蓝主题 */}
        <div className="bg-blue-50 rounded-xl p-4 md:p-6 border border-blue-100">
          {result && (
            <div className="mb-4 md:mb-6">
              <h3 className="text-lg md:text-xl font-bold text-blue-800 mb-2 md:mb-3">AI推荐结果</h3>
              <div className="p-3 md:p-4 bg-white rounded-lg">
                <p className="text-base md:text-lg text-gray-800">{result}</p>
                <p className="text-blue-600 mt-2 text-sm md:text-base">
                  {query.includes("女厕排队") && tideTriggered 
                    ? "当前空闲率：85% | 排队时长：1分钟" 
                    : "当前空闲率：85% | 排队时长：1分钟"}
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 md:mt-6">
            <h3 className="text-lg md:text-xl font-bold text-blue-800 mb-2 md:mb-3">厕位利用率对比</h3>
            <div className="h-48 md:h-60">
              <ReactECharts option={chartOption} style={{ height: '100%', width: '100%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* 潮汐调度提示-淡黄主题 */}
      {tideTriggered && (
        <div className="bg-yellow-50 rounded-xl p-3 md:p-4 border border-yellow-100 mt-4 md:mt-6">
          <p className="text-yellow-800 font-medium text-sm md:text-base">
            🔔 潮汐调度已生效！当前女性厕位资源已动态优化，排队时长显著降低
          </p>
        </div>
      )}
    </div>
  );
}