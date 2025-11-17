"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/requests";

interface MaternityStall {
  stall_id: string;
  location: string;
  status: "available" | "occupied" | "maintenance";
  nursing_table: boolean;
  milk_warmer: boolean;
}

interface BookingRequest {
  stall_id: string;
  booking_time: string; // ISO format
}

export default function MaternityPage() {
  const [stalls, setStalls] = useState<MaternityStall[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingTime, setBookingTime] = useState<string>("");

  const fetchStalls = async () => {
    try {
      const response = await api.get<{ data: MaternityStall[] }>("/api/special/get-maternity-stalls");
      setStalls(response.data.data);
    } catch (err) {
      setError("获取母婴设施状态失败");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const bookStall = async (stallId: string) => {
    if (!bookingTime) {
      alert("请选择预约时间");
      return;
    }

    // 检查预约时间是否符合要求（当前时间+5分钟后，且不超过30分钟）
    const now = new Date();
    const selectedTime = new Date(bookingTime);
    const timeDiff = selectedTime.getTime() - now.getTime();
    const minutesDiff = timeDiff / (1000 * 60);

    if (minutesDiff < 5) {
      alert("预约时间需在当前时间5分钟之后");
      return;
    }

    if (minutesDiff > 30) {
      alert("预约时间不能超过当前时间30分钟之后");
      return;
    }

    try {
      const bookingData: BookingRequest = {
        stall_id: stallId,
        booking_time: bookingTime
      };

      await api.post("/api/special/book-maternity", bookingData);
      alert("预约成功！");
    } catch (err) {
      alert("预约失败");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStalls();
  }, []);

  const getStatusText = (status: string) => {
    switch (status) {
      case "available":
        return "空闲";
      case "occupied":
        return "使用中";
      case "maintenance":
        return "维护中";
      default:
        return "未知";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "text-green-600";
      case "occupied":
        return "text-red-600";
      case "maintenance":
        return "text-gray-600";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-white p-4" style={{ color: '#000000', fontSize: '18px' }}>
      <h1 className="text-2xl font-bold mb-6 text-center">母婴专区</h1>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* 母婴设施列表 */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">母婴厕位+哺乳室状态</h2>
        {loading ? (
          <p className="text-gray-500 text-center py-4">加载中...</p>
        ) : stalls.length > 0 ? (
          <div className="space-y-4">
            {stalls.map((stall) => (
              <div key={stall.stall_id} className="bg-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{stall.location}</h3>
                    <div className="mt-1">
                      <span className={`text-sm ${getStatusColor(stall.status)}`}>
                        状态: {getStatusText(stall.status)}
                      </span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-sm ${stall.nursing_table ? 'text-green-600' : 'text-gray-500'}`}>
                        {stall.nursing_table ? '✓' : '✗'} 护理台
                      </span>
                      <span className={`ml-3 text-sm ${stall.milk_warmer ? 'text-green-600' : 'text-gray-500'}`}>
                        {stall.milk_warmer ? '✓' : '✗'} 温奶器
                      </span>
                    </div>
                  </div>
                </div>

                {/* 预约功能 */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <label className="block mb-2">预约使用:</label>
                  <div className="flex">
                    <input
                      type="datetime-local"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-l-lg p-2 text-black bg-white"
                    />
                    <button
                      onClick={() => bookStall(stall.stall_id)}
                      className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded-r-lg"
                    >
                      预约
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">暂无设施信息</p>
        )}
      </div>
    </div>
  );
}