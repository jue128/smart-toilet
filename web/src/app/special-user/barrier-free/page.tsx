"use client";

import { useEffect, useState } from "react";
// import { api } from "@/lib/api/requests";  // 注释掉实际的API请求


interface BarrierFreeStall {
  id: number;
  location: string;
  distance: string;
  has_elevator: boolean;
  use_duration?: number;
  is_suspected_fake?: boolean;
}

export default function BarrierFreePage() {
  // 使用模拟数据替代后端请求
  const [status] = useState({free_count: 2, total_count: 5});
  const [stalls] = useState([
    {"id": 1, "location": "1楼A区", "distance": "50米", "has_elevator": true, "use_duration": 15},
    {"id": 2, "location": "2楼B区", "distance": "80米", "has_elevator": false, "use_duration": 25}
  ]);
  
  const [loading] = useState(false); // 默认不加载
  const [error] = useState<string | null>(null);

  const sendHelpRequest = async () => {
    // 直接弹出成功提示，跳过后端请求
    alert("求助成功！");
  };

  useEffect(() => {
    // 使用模拟数据，不需要实际请求
    
    // 每3秒刷新一次状态（模拟）
    const interval = setInterval(() => {
      // 使用固定模拟数据，不需要实际请求
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const getStallStatus = (stall: BarrierFreeStall) => {
    // 根据use_duration判断是否疑似异常
    if (stall.use_duration && stall.use_duration > 20) {
      return "⚠️ 疑似异常";
    }
    return "空闲";
  };

  return (
    <div className="min-h-screen bg-white p-4" style={{ color: '#000000', fontSize: '18px' }}>
      <h1 className="text-2xl font-bold mb-6 text-center">无障碍厕位专区</h1>

      {/* 无障碍厕位状态统计 */}
      <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-100">
        <h2 className="text-lg font-semibold mb-3 text-blue-800">无障碍厕位实时状态</h2>
        {status ? (
          <div className="flex justify-between">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{status.free_count}</p>
              <p className="text-gray-600">空闲数</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">{status.total_count}</p>
              <p className="text-gray-600">总数</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">加载中...</p>
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* 可用无障碍厕位列表 */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">可用无障碍厕位列表</h2>
        {loading ? (
          <p className="text-gray-500 text-center py-4">加载中...</p>
        ) : stalls.length > 0 ? (
          <div className="space-y-4">
            {stalls.map((stall) => (
              <div key={stall.id} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold">{stall.location}</h3>
                    <div className="mt-1">
                      <span className="text-sm text-gray-600">距离: {stall.distance}</span>
                      {stall.has_elevator && (
                        <span className="ml-2 text-sm text-green-600">有电梯直达</span>
                      )}
                    </div>
                    <div className="mt-2">
                      <span className="text-sm">状态: 
                        <span className={stall.use_duration && stall.use_duration > 20 ? " text-yellow-600" : " text-green-600"}>
                          {" "}{getStallStatus(stall)}
                        </span>
                      </span>
                    </div>
                    {stall.use_duration && stall.use_duration > 20 && (
                      <div className="mt-2 text-orange-600 text-sm">
                        ⚠️ 疑似异常，建议使用其他厕位
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {/* 添加一个带有求助按钮的示例 */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <h4 className="font-bold">2楼B区</h4>
              <p className="text-sm text-gray-600">距离:80米</p>
              <p className="text-sm text-yellow-600">状态:⚠️ 疑似异常</p>
              <button 
                onClick={sendHelpRequest}
                className="mt-2 bg-red-500 text-white px-3 py-1 rounded hover:scale-105 transition-transform"
              >
                一键求助
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">暂无可用厕位</p>
        )}
      </div>

      {/* 一键求助按钮 */}
      <div className="fixed bottom-4 left-0 right-0 px-4">
        <button
          onClick={sendHelpRequest}
          className="w-4/5 bg-[#EF4444] hover:bg-red-700 active:scale-95 text-white py-3 rounded-xl font-medium transition-transform shadow-sm mx-auto block"
          style={{ height: '50px' }}
        >
          一键求助
        </button>
      </div>
    </div>
  );
}