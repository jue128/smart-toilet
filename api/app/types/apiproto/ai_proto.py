from pydantic import BaseModel, Field
from datetime import datetime
from ..base_proto import BaseResponse

# AI预测的请求参数
class AiPredictionRequest(BaseModel):
    toilet_id: str = Field(..., description="厕所ID")
    prediction_period: int = Field(15, description="预测时长(分钟)")

# AI预测的响应格式
class AiPredictionResult(BaseModel):
    toilet_id: str = Field(..., description="厕所ID")
    predict_time: datetime = Field(..., description="预测时间点")
    predict_wait_time: float = Field(..., description="预测等待时间(分钟)")
    confidence: float = Field(..., description="可信度(0-1)")

# AI预测的响应封装
class AiPredictionResponse(BaseResponse):
    data: AiPredictionResult = Field(..., description="预测结果")