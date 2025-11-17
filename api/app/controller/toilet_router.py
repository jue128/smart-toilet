from fastapi import APIRouter, Query, Body
from typing import List
from app.types.apiproto.toilet_proto import ToiletCreate, ToiletCreateResponse, ToiletDetail
from app.types.apiproto.ai_proto import AiPredictionRequest, AiPredictionResponse
from app.service.toilet_service import ToiletService
from app.types.base_proto import BaseResponse

# 创建路由对象，前缀/toilet，标签"厕所管理"
router = APIRouter(prefix="/toilet", tags=["厕所管理"])
service = ToiletService()  # 实例化业务逻辑服务

# 1. POST /toilet/create - 创建厕所接口
@router.post("/create", response_model=ToiletCreateResponse, summary="创建新厕所")
async def create_toilet(req: ToiletCreate):
    result = service.create_toilet(req)
    return ToiletCreateResponse(data=result)

# 2. POST /toilet/ai/predict - AI预测等待时间接口
@router.post("/ai/predict", response_model=AiPredictionResponse, summary="AI预测等待时间")
async def predict_wait_time(req: AiPredictionRequest):
    result = service.get_ai_prediction(req)
    return AiPredictionResponse(data=result)

# 3. GET /toilet/list - 查询所有厕所接口
@router.get("/list", response_model=BaseResponse[List[ToiletDetail]], summary="查询所有厕所")
async def get_all_toilets():
    result = service.get_all_toilets()
    return BaseResponse(data=result, message="查询成功")

# 新增：AI潮汐调度接口
ai_router = APIRouter(prefix="/toilet/ai", tags=["AI潮汐调度"])
service_ai = ToiletService()

@ai_router.post("/tide/schedule", summary="触发潮汐调度（银泰负一楼）")
def tide_schedule(
    use_mock: bool = Query(True, description="开发阶段是否用模拟数据，True=用模拟数据")
):
    """
    开发阶段测试：默认用模拟数据（排队6人，男性空闲率50%），应返回转换2个厕位的结果
    """
    result = service_ai.trigger_tide_schedule(use_mock=use_mock)
    return {"code": 200, "data": result, "message": "潮汐调度执行完成"}

# 新增：自然语言查询接口
@ai_router.post("/nlp/query", summary="自然语言查询（银泰负一楼）")
def nlp_toilet_query(
    query: str = Body(..., description="用户自然语言查询，示例：'银泰负一楼女厕要等多久'、'推荐厕位'")
):
    """
    开发阶段测试：支持3类查询：
    1. 查询排队时间："银泰负一楼女厕要等多久"
    2. 推荐厕位："银泰负一楼推荐哪个厕位"
    3. 查询潮汐状态："银泰负一楼有几个潮汐厕位开放"
    """
    result = service_ai.nlp_toilet_query(query)
    return {"code": 200, "data": {"answer": result}, "message": "查询成功"}

# 添加AI路由到主路由
router.include_router(ai_router)