"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@lib/api/requests";

interface TaskStats {
  total_tasks: number;
  completed_tasks: number;
}

interface AITask {
  task_id: string;
  stall_location: string;
  priority: "high" | "medium" | "low";
  reason: string;
  sensor_data: string;
}

// 添加 API 响应的数据类型定义
interface ApiResponse<T> {
  data: T;
}

export default function TaskSchedulePage() {
  const [taskStats, setTaskStats] = useState<TaskStats | null>(null);
  const [aiTasks, setAiTasks] = useState<AITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTaskStats = useCallback(async () => {
    try {
      const response = await api.get<ApiResponse<TaskStats>>("/cleaner/get-task-stats");
      setTaskStats(response.data.data);
    } catch (err) {
      setError("获取任务统计数据失败");
      console.error(err);
    }
  }, []);

  const fetchAiTasks = useCallback(async () => {
    try {
      const response = await api.get<ApiResponse<AITask[]>>("/cleaner/get-ai-tasks");
      setAiTasks(response.data.data);
    } catch (err) {
      setError("获取AI任务列表失败");
      console.error(err);
    }
  }, []);

  const refreshTasks = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchTaskStats(), fetchAiTasks()]);
    setLoading(false);
  }, [fetchTaskStats, fetchAiTasks]);

  const handleNavigate = (taskId: string) => {
    // 导航到厕位功能
    alert(`导航到厕位: ${taskId}`);
  };

  const handleMarkComplete = (taskId: string) => {
    // 标记完成功能
    alert(`标记完成: ${taskId}`);
  };

  useEffect(() => {
    const initialize = async () => {
      await refreshTasks();
    };

    initialize();
  }, [refreshTasks]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high":
        return "高";
      case "medium":
        return "中";
      case "low":
        return "低";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-4">
      <h1 className="text-2xl font-bold mb-6 text-center">保洁任务调度</h1>

      {/* 今日任务统计 */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">今日任务统计</h2>
        {taskStats ? (
          <div className="flex justify-between">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{taskStats.total_tasks}</p>
              <p className="text-gray-600">总任务数</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{taskStats.completed_tasks}</p>
              <p className="text-gray-600">已完成</p>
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

      {/* AI排序任务列表 */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">AI排序任务列表</h2>
        {loading ? (
          <p className="text-gray-500 text-center py-4">加载中...</p>
        ) : aiTasks.length > 0 ? (
          <div className="space-y-4">
            {aiTasks.map((task) => (
              <div key={task.task_id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{task.stall_location}</h3>
                    <div className="flex items-center mt-1">
                      <span className={`text-xs text-white px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                        优先级{getPriorityText(task.priority)}
                      </span>
                      <span className="ml-2 text-sm text-gray-600">{task.reason}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">{task.sensor_data}</p>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button
                      onClick={() => handleNavigate(task.task_id)}
                      className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white px-3 py-1 rounded-lg text-sm transition-transform"
                    >
                      导航
                    </button>
                    <button
                      onClick={() => handleMarkComplete(task.task_id)}
                      className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-3 py-1 rounded-lg text-sm transition-transform"
                    >
                      完成
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">暂无任务</p>
        )}
      </div>

      {/* 刷新按钮 */}
      <div className="fixed bottom-4 left-0 right-0 px-4">
        <button
          onClick={refreshTasks}
          disabled={loading}
          className={`w-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white py-3 rounded-xl font-medium transition-transform shadow-sm ${
            loading ? "opacity-50" : ""
          }`}
        >
          {loading ? "刷新中..." : "刷新任务"}
        </button>
      </div>
    </div>
  );
}