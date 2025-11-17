from pydantic import BaseModel, Field
from typing import Generic, TypeVar, Optional, List

# 通用响应模型（所有接口的统一返回格式）
T = TypeVar('T')
class BaseResponse(BaseModel, Generic[T]):
    code: int = Field(200, description="状态码，200表示成功")
    message: str = Field("success", description="响应消息")
    data: Optional[T] = Field(None, description="响应数据")

# 分页请求模型
class PageRequest(BaseModel):
    page: int = Field(1, ge=1, description="页码，从1开始")
    page_size: int = Field(10, ge=1, le=100, description="每页条数")