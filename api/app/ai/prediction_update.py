from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict, Any
from datetime import datetime, timedelta
import os

# 尝试导入redis，如果不存在则设置为None
try:
    import redis
except ImportError:
    redis = None

# 数据模型定义
class UserBehaviorRequest(BaseModel):
    user_anonymous_id: str
    toilet_id: str
    use_duration: float
    feedback: int  # 用户评分 1-5星
    timestamp: str

class UpdateModelResponse(BaseModel):
    message: str
    new_accuracy: float

# 创建路由对象
router = APIRouter(prefix="/ai", tags=["AI预测模型"])

# Redis连接（用于限制接口调用频率）
redis_client = None
if redis:  # 只有在redis模块成功导入后才尝试创建客户端
    try:
        redis_host = os.getenv("REDIS_HOST", "localhost")
        redis_port = int(os.getenv("REDIS_PORT", 6379))
        redis_client = redis.Redis(host=redis_host, port=redis_port, decode_responses=True)
    except:
        redis_client = None
else:
    redis_client = None

class PredictionUpdateHandler:
    """
    AI预测模型更新处理器
    """
    
    @staticmethod
    def save_user_behavior(behavior: UserBehaviorRequest) -> bool:
        """
        保存用户行为数据用于模型训练
        在实际应用中，这些数据应该存储到数据库中
        """
        # 模拟保存到数据库的操作
        print(f"保存用户行为数据: {behavior}")
        return True
    
    @staticmethod
    def update_prediction_model() -> dict:
        """
        更新预测模型
        在实际应用中，这里应该执行模型训练逻辑
        """
        # 模拟模型更新过程
        # 在实际项目中，这里会:
        # 1. 从数据库读取最近7天的用户行为数据
        # 2. 使用LightGBM重新训练模型
        # 3. 更新ai_prediction表中的accuracy字段
        # 4. 返回新的准确率
        
        # 模拟一些计算过程
        import random
        old_accuracy = 0.85  # 假设旧的准确率是85%
        new_accuracy = old_accuracy + random.uniform(-0.02, 0.02)  # 模拟准确率的小幅波动
        new_accuracy = max(0.0, min(1.0, new_accuracy))  # 确保在0-1之间
        
        return {
            "message": "模型更新成功",
            "new_accuracy": round(new_accuracy, 4)
        }
    
    @staticmethod
    def can_update_model() -> bool:
        """
        检查是否可以更新模型（每日仅允许调用1次）
        """
        if not redis_client:
            # 如果没有Redis，则不做频率限制
            return True
            
        today = datetime.now().strftime("%Y-%m-%d")
        key = f"model_update:{today}"
        
        # 检查今天是否已经调用过
        if redis_client.exists(key):
            return False
            
        return True
    
    @staticmethod
    def record_model_update() -> None:
        """
        记录模型更新时间
        """
        if not redis_client:
            return
            
        today = datetime.now().strftime("%Y-%m-%d")
        key = f"model_update:{today}"
        
        # 设置过期时间为24小时
        redis_client.setex(key, 86400, "1")

# 接口1: 保存用户行为数据
@router.post("/save-user-behavior", response_model=Dict[str, Any])
async def save_user_behavior(behavior: UserBehaviorRequest):
    """
    接收并保存用户行为数据，用于模型训练
    """
    try:
        success = PredictionUpdateHandler.save_user_behavior(behavior)
        if success:
            return {
                "code": 200,
                "data": {},
                "message": "用户行为数据保存成功"
            }
        else:
            raise HTTPException(status_code=500, detail="保存用户行为数据失败")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"保存用户行为数据失败: {str(e)}")

# 接口2: 更新预测模型
@router.get("/update-prediction-model", response_model=Dict[str, Any])
async def update_prediction_model():
    """
    更新AI预测模型，每日仅允许调用1次
    """
    try:
        # 检查是否可以更新模型
        if not PredictionUpdateHandler.can_update_model():
            raise HTTPException(status_code=429, detail="今日已调用过模型更新接口，请明日再试")
        
        # 执行模型更新
        result = PredictionUpdateHandler.update_prediction_model()
        
        # 记录更新时间
        PredictionUpdateHandler.record_model_update()
        
        return {
            "code": 200,
            "data": {
                "new_accuracy": result["new_accuracy"]
            },
            "message": result["message"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"模型更新失败: {str(e)}")