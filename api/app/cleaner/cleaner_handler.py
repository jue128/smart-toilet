from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from pydantic import BaseModel
from datetime import datetime
import os

# 数据模型定义
class TaskStatsResponse(BaseModel):
    total_tasks: int
    completed_tasks: int

class AITaskResponse(BaseModel):
    task_id: str
    stall_location: str
    priority: str
    reason: str
    sensor_data: str

class FeedbackRequest(BaseModel):
    stall_id: str
    clean_result: str
    remark: str
    submit_time: str

class FeedbackResponse(BaseModel):
    message: str

# 创建路由对象
router = APIRouter(prefix="/cleaner", tags=["保洁端接口"])

# 模拟数据存储（实际项目中应该使用数据库）
# 这里仅为演示目的，在真实环境中应替换为真实的数据库查询
MOCK_TASK_STATS = {
    "total_tasks": 12,
    "completed_tasks": 8
}

MOCK_AI_TASKS = [
    {
        "task_id": "task_001",
        "stall_location": "3楼女厕A01",
        "priority": "high",
        "reason": "高频使用+异味检测",
        "sensor_data": "使用次数: 45次, 异常指数: 0.85"
    },
    {
        "task_id": "task_002",
        "stall_location": "2楼男厕B03",
        "priority": "medium",
        "reason": "长时间未清洁",
        "sensor_data": "上次清洁: 3小时前, 使用次数: 28次"
    },
    {
        "task_id": "task_003",
        "stall_location": "1楼无障碍C01",
        "priority": "high",
        "reason": "用户反馈问题",
        "sensor_data": "用户评分: 2星, 反馈数量: 3条"
    }
]

def verify_token(token: str = None) -> bool:
    """
    简单的令牌验证函数
    实际项目中应实现完整的身份验证机制
    """
    # 在实际应用中，这里应该验证JWT token或其他认证方式
    # 示例中我们只是检查是否有token
    return token is not None

def auth_required(token: str = None):
    """
    认证依赖项
    """
    if not verify_token(token):
        raise HTTPException(status_code=401, detail="未授权访问")
    return True

# 接口1: 获取任务统计
@router.get("/get-task-stats", response_model=Dict[str, Any])
async def get_task_stats(auth: bool = Depends(auth_required)):
    """
    返回保洁员今日任务统计
    """
    return {
        "code": 200,
        "data": MOCK_TASK_STATS,
        "message": "获取任务统计成功"
    }

# 接口2: 获取AI排序任务列表
@router.get("/get-ai-tasks", response_model=Dict[str, Any])
async def get_ai_tasks(auth: bool = Depends(auth_required)):
    """
    返回AI排序的清洁任务列表
    """
    return {
        "code": 200,
        "data": MOCK_AI_TASKS,
        "message": "获取任务列表成功"
    }

# 接口3: 提交清洁反馈
@router.post("/submit-feedback", response_model=Dict[str, Any])
async def submit_feedback(feedback: FeedbackRequest, auth: bool = Depends(auth_required)):
    """
    接收并处理清洁反馈
    """
    try:
        # 在实际应用中，这里应该将反馈数据存储到数据库
        # 并更新相关厕位的清洁状态
        
        # 模拟处理过程
        print(f"收到清洁反馈: {feedback}")
        
        return {
            "code": 200,
            "data": {},
            "message": "反馈提交成功"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"提交反馈失败: {str(e)}")