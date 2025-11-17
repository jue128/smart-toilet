"use client";

import { useState, useEffect } from "react";
import { useSpeechRecognition } from "react-speech-recognition";
import { api } from "@lib/api/requests";

interface OfflineFeedback {
  stall_id: string;
  clean_result: string;
  remark: string;
  submit_time: string;
}

export default function CleanFeedbackPage() {
  const [stallId, setStallId] = useState("");
  const [cleanResult, setCleanResult] = useState<"合格" | "不合格" | "">("");
  const [remark, setRemark] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // 检查浏览器是否支持语音识别
  const isSpeechSupported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const startListening = () => {
    resetTranscript();
    // @ts-expect-error: react-speech-recognition库的类型定义问题
    useSpeechRecognition.startListening({ continuous: true });
  };

  const stopListening = () => {
    // @ts-expect-error: react-speech-recognition库的类型定义问题
    useSpeechRecognition.stopListening();
  };

  // 当语音识别有结果时更新备注
  useEffect(() => {
    if (transcript) {
      setRemark(transcript);
    }
  }, [transcript]);

  // 页面加载时尝试提交离线反馈
  useEffect(() => {
    const submitOfflineFeedback = async () => {
      try {
        const offlineFeedbacks = JSON.parse(localStorage.getItem("offline_feedbacks") || "[]") as OfflineFeedback[];
        
        if (offlineFeedbacks.length > 0) {
          setMessage({ type: "success", text: `正在提交${offlineFeedbacks.length}条离线反馈...` });
          
          // 逐条提交离线反馈
          for (const feedback of offlineFeedbacks) {
            await api.post("/cleaner/submit-feedback", feedback);
          }
          
          // 清空本地存储
          localStorage.removeItem("offline_feedbacks");
          setMessage({ type: "success", text: `成功提交${offlineFeedbacks.length}条离线反馈！` });
        }
      } catch (error) {
        console.error("提交离线反馈失败:", error);
        setMessage({ type: "error", text: "提交离线反馈时遇到问题，请稍后重试" });
      }
    };

    submitOfflineFeedback();
  }, []);

  const handleSubmit = async () => {
    if (!stallId) {
      setMessage({ type: "error", text: "请输入厕位ID" });
      return;
    }

    if (!cleanResult) {
      setMessage({ type: "error", text: "请选择清洁结果" });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const feedbackData = {
      stall_id: stallId,
      clean_result: cleanResult,
      remark: remark,
      submit_time: new Date().toISOString(),
    };

    try {
      await api.post("/cleaner/submit-feedback", feedbackData);
      setMessage({ type: "success", text: "反馈提交成功！" });
      
      // 清空表单
      setStallId("");
      setCleanResult("");
      setRemark("");
      resetTranscript();
    } catch {
      // 网络错误，保存到本地
      const offlineFeedbacks = JSON.parse(localStorage.getItem("offline_feedbacks") || "[]") as OfflineFeedback[];
      offlineFeedbacks.push(feedbackData);
      localStorage.setItem("offline_feedbacks", JSON.stringify(offlineFeedbacks));
      
      setMessage({ type: "error", text: "网络异常，反馈已保存，联网后自动提交" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 如果浏览器不支持语音识别，则显示提示
  if (typeof window !== "undefined" && !browserSupportsSpeechRecognition) {
    return (
      <div className="min-h-screen bg-green-50 p-4">
        <h1 className="text-2xl font-bold mb-6 text-center">清洁反馈</h1>
        <p className="text-red-500 text-center">您的浏览器不支持语音识别功能</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 p-4">
      <h1 className="text-2xl font-bold mb-6 text-center">清洁反馈</h1>

      {/* 扫码区域 */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">厕位扫码</h2>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500 mb-4">请扫描厕位二维码</p>
          <input
            type="text"
            value={stallId}
            onChange={(e) => setStallId(e.target.value)}
            placeholder="或手动输入厕位ID"
            className="border p-2 rounded-md w-full shadow-sm"
          />
        </div>
      </div>

      {/* 清洁结果 */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">清洁结果</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => setCleanResult("合格")}
            className={`flex-1 py-3 rounded-lg font-medium transition-transform active:scale-95 ${
              cleanResult === "合格"
                ? "bg-green-500 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            合格
          </button>
          <button
            onClick={() => setCleanResult("不合格")}
            className={`flex-1 py-3 rounded-lg font-medium transition-transform active:scale-95 ${
              cleanResult === "不合格"
                ? "bg-red-500 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            不合格
          </button>
        </div>
      </div>

      {/* 问题备注 */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">问题备注</h2>
        <div className="mb-3">
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="请输入问题描述（可选）"
            rows={3}
            className="border p-2 rounded-md w-full shadow-sm"
          />
        </div>
        
        {isSpeechSupported && (
          <div className="flex items-center">
            <button
              onClick={listening ? stopListening : startListening}
              className={`flex-1 py-2 rounded-lg font-medium ${
                listening
                  ? "bg-red-500 text-white"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              {listening ? "停止语音输入" : "语音输入"}
            </button>
            {listening && (
              <span className="ml-2 text-sm text-red-500 animate-pulse">录音中...</span>
            )}
          </div>
        )}
        
        {transcript && !remark && (
          <p className="text-gray-500 mt-2 text-sm">识别结果：{transcript}</p>
        )}
      </div>

      {/* 消息提示 */}
      {message && (
        <div
          className={`p-3 rounded-lg mb-4 ${
            message.type === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 提交按钮 */}
      <div className="fixed bottom-4 left-0 right-0 px-4">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`w-full py-3 rounded-xl font-medium transition-transform active:scale-95 shadow-sm ${
            isSubmitting
              ? "bg-gray-400 text-white"
              : "bg-emerald-500 hover:bg-emerald-600 text-white"
          }`}
        >
          {isSubmitting ? "提交中..." : "提交反馈"}
        </button>
      </div>
    </div>
  );
}