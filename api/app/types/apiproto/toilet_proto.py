from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum
from ..base_proto import BaseResponse

# 厕位类型枚举（和数据库模型对应）
class StallType(str, Enum):
    MALE = "male"
    FEMALE = "female"
    DISABLED = "disabled"
    TIDE = "tide"

# 创建厕所的请求参数
class ToiletCreate(BaseModel):
    location: str = Field(..., description="位置描述，如XX商场3楼")
    floor: str = Field(..., description="楼层")
    total_stalls: int = Field(..., ge=1, description="总厕位数量")

# 厕所详情的响应格式
class ToiletDetail(BaseModel):
    id: str = Field(..., description="厕所ID")
    location: str = Field(..., description="位置")
    floor: str = Field(..., description="楼层")
    current_status: str = Field(..., description="状态")
    avg_wait_time: float = Field(..., description="平均等待时间(分钟)")

# 创建厕所的响应格式
class ToiletCreateResponse(BaseResponse):
    data: ToiletDetail = Field(..., description="创建的厕所信息")