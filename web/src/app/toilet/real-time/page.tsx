"use client";

import { useToiletRealTime } from "@/modules/toilet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils"; // 复用项目现有工具函数
import { useEffect, useState } from "react";
import { toiletApi } from "@/modules/toilet/api";
import { PredictionDataPoint, ToiletPredictionResult } from "@/modules/toilet/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ToiletRealTimePage() {
  const { data, isLoading, mutate } = useToiletRealTime(true);
  const [predictionData, setPredictionData] = useState<PredictionDataPoint[]>([]);
  const [predictionLoading, setPredictionLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPredictionData = async () => {
    try {
      setPredictionLoading(true);
      setError("");
      
      // 获取排队预测数据
      const predRes: ToiletPredictionResult = await toiletApi.getPrediction(1);
      const now = new Date();
      const timePoints: PredictionDataPoint[] = [
        { time: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: predRes.predict_wait_time },
        { time: new Date(now.getTime() + 5 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: Math.max(0, predRes.predict_wait_time - 1) },
        { time: new Date(now.getTime() + 10 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: Math.max(0, predRes.predict_wait_time - 2) },
        { time: new Date(now.getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: Math.max(0, predRes.predict_wait_time - 3) },
      ];
      setPredictionData(timePoints);
    } catch (error: any) {
      console.error("获取预测数据失败:", error);
      setError("数据加载失败，请稍后刷新重试");
      
      // 设置默认数据以防止页面空白
      const now = new Date();
      const defaultPoints: PredictionDataPoint[] = [
        { time: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: 5 },
        { time: new Date(now.getTime() + 5 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: 4 },
        { time: new Date(now.getTime() + 10 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: 3 },
        { time: new Date(now.getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), waitTime: 2 },
      ];
      setPredictionData(defaultPoints);
    } finally {
      setPredictionLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictionData();
  }, []);

  const refreshAllData = async () => {
    try {
      await mutate(); // 刷新实时状态数据
      await fetchPredictionData(); // 刷新预测数据
    } catch (error) {
      console.error("刷新数据失败:", error);
      setError("数据刷新失败，请稍后重试");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        加载银泰负一楼女厕实时数据中...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">银泰负一楼女厕实时状态</h1>

      <Card className="p-6 mb-6 border border-gray-200 shadow-sm bg-white">
        <div className="space-y-3">
          <div>
            <span className="text-gray-600 mr-2">当前状态：</span>
            <span className="font-medium">{data?.reason}</span>
          </div>
          <div>
            <span className="text-gray-600 mr-2">潮汐调度动作：</span>
            <span className={cn(
              data?.action === "convert" ? "text-green-600" :
              data?.action === "recover" ? "text-blue-600" : "text-gray-500",
              "font-medium"
            )}>
              {data?.action === "convert" ? "开放潮汐厕位" :
               data?.action === "recover" ? "恢复潮汐厕位" : "无调度动作"}
            </span>
          </div>
          <div>
            <span className="text-gray-600 mr-2">已开放潮汐厕位：</span>
            <span className="font-bold text-lg">{data?.convert_num || 0}个</span>
          </div>
        </div>
      </Card>

      <Button
        onClick={refreshAllData}
        disabled={isLoading || predictionLoading}
        className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mb-6 flex items-center"
      >
        {isLoading || predictionLoading ? (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        ) : (
          <svg
            className="mr-2 h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        )}
        {isLoading || predictionLoading ? "刷新中..." : "刷新实时数据"}
      </Button>

      {error ? (
        <div className="border rounded p-4 bg-red-50 text-red-700 mb-6">
          <p>{error}</p>
        </div>
      ) : null}

      <Card className="p-6 border border-gray-200 shadow-sm bg-white">
        <h2 className="text-xl font-bold mb-4">未来15分钟排队时间预测</h2>
        {predictionLoading ? (
          <div className="flex items-center justify-center h-64">
            <p>加载预测数据中...</p>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={predictionData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis 
                  label={{ value: '排队时间(分钟)', angle: -90, position: 'insideLeft', fill: '#666' }} 
                  stroke="#666"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
                  }} 
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="waitTime" 
                  name="排队时间" 
                  stroke="#4f46e5" 
                  strokeWidth={2}
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}