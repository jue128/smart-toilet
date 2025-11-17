from fastapi import APIRouter
from app.service.toilet_service import ToiletService

router = APIRouter(prefix="/toilet/ai", tags=["AI潮汐调度"])
service = ToiletService()

@router.post("/tide/schedule", summary="触发潮汐调度（银泰负一楼）")
async def tide_schedule():
    result = service.trigger_tide_schedule()
    return {"code": 200, "data": result, "message": "潮汐调度执行完成"}