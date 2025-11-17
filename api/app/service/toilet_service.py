from app.dao.toilet_dao import ToiletDao, AiPredictionDao
from app.types.apiproto.toilet_proto import ToiletCreate, ToiletDetail
from app.types.apiproto.ai_proto import AiPredictionRequest, AiPredictionResult
from datetime import datetime
from app.ai.tide_scheduler import execute_tide_schedule

class ToiletService:
    def __init__(self):
        self.toilet_dao = ToiletDao()  # 实例化厕所DAO
        self.ai_dao = AiPredictionDao()  # 实例化AI预测DAO

    # 创建厕所的业务逻辑
    def create_toilet(self, req: ToiletCreate) -> ToiletDetail:
        # 调用DAO创建厕所
        toilet = self.toilet_dao.create_toilet(req)
        # 转换为响应格式并返回
        return ToiletDetail(
            id=toilet.id,
            location=toilet.location,
            floor=toilet.floor,
            current_status=toilet.current_status.value,
            avg_wait_time=toilet.avg_wait_time
        )

    # AI预测等待时间的业务逻辑
    def get_ai_prediction(self, req: AiPredictionRequest) -> AiPredictionResult:
        # 模拟AI预测结果（实际项目中替换为真实模型调用）
        predicted_time = 5.0  # 预测等待5分钟
        confidence = 0.85     # 预测可信度85%
        
        # 调用DAO保存预测结果
        self.ai_dao.save_prediction(
            toilet_id=req.toilet_id,
            wait_time=predicted_time,
            confidence=confidence,
            period=req.prediction_period
        )
        
        # 转换为响应格式并返回
        return AiPredictionResult(
            toilet_id=req.toilet_id,
            predict_time=datetime.now(),
            predict_wait_time=predicted_time,
            confidence=confidence
        )

    # 新增：AI潮汐调度接口（管理员可手动触发，也可定时任务自动触发）
    def trigger_tide_schedule(self, use_mock: bool = True):
        """触发潮汐调度（开发阶段默认用模拟数据）"""
        return execute_tide_schedule(use_mock=use_mock)
    
    def nlp_toilet_query(self, query: str):
        """自然语言查询厕所相关信息"""
        from app.ai.nlp_handler import generate_answer
        return generate_answer(query)
