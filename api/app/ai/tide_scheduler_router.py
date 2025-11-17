from fastapi import APIRouter
from pydantic import BaseModel
from app.ai.tide_scheduler import generate_tide_scheme

# 创建路由实例
router = APIRouter(prefix="/ai", tags=["AI潮汐调度"])

# 定义请求体模型
class TideSchemeRequest(BaseModel):
    female_shortage: int
    male_idle_rate: float

# 定义响应体模型
class TideSchemeResponse(BaseModel):
    convert_num: int
    duration_hours: float
    recovery_condition: str
    message: str = "调度方案生成成功"

@router.post("/generate-tide-scheme", response_model=TideSchemeResponse)
async def generate_tide_scheme_endpoint(request: TideSchemeRequest):
    """
    生成AI潮汐调度方案
    
    参数:
    - female_shortage: 女性厕位缺口数量
    - male_idle_rate: 男性厕位空闲率 (0-1之间的浮点数)
    
    返回:
    - convert_num: 推荐转换的厕位数量
    - duration_hours: 建议持续时长(小时)
    - recovery_condition: 恢复条件
    """
    try:
        scheme = generate_tide_scheme(request.female_shortage, request.male_idle_rate)
        return TideSchemeResponse(**scheme)
    except Exception as e:
        return {
            "convert_num": 0,
            "duration_hours": 0,
            "recovery_condition": "无",
            "message": f"调度方案生成失败: {str(e)}"
        }