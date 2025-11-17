from typing import List
from sqlalchemy.orm import Session
from app.dao.base_dao import BaseDao, get_db_session
from app.dao.models.toilet_model import Toilet, Stall, AiPrediction, RealTimeQueue, TideLog
from app.types.apiproto.toilet_proto import ToiletCreate
from datetime import datetime
import uuid

# 厕所数据访问类（继承基础DAO）
class ToiletDao(BaseDao):
    def __init__(self):
        super().__init__(Toilet)  # 关联Toilet数据库模型

    # 创建厕所（接收ToiletCreate参数，返回创建的Toilet对象）
    def create_toilet(self, req: ToiletCreate) -> Toilet:
        with get_db_session() as db:  # 自动获取数据库会话
            toilet = Toilet(
                location=req.location,
                floor=req.floor,
                total_stalls=req.total_stalls
            )
            return self.create(db, toilet)  # 调用父类create方法提交数据

    # 查询所有厕所（返回Toilet对象列表）
    def get_all_toilets(self) -> List[Toilet]:
        with get_db_session() as db:
            return db.query(Toilet).all()

# AI预测数据访问类（继承基础DAO）
class AiPredictionDao(BaseDao):
    def __init__(self):
        super().__init__(AiPrediction)  # 关联AiPrediction数据库模型

    # 保存AI预测结果（接收参数，返回创建的AiPrediction对象）
    def save_prediction(self, toilet_id: str, wait_time: float, confidence: float, period: int = 15) -> AiPrediction:
        with get_db_session() as db:
            prediction = AiPrediction(
                toilet_id=toilet_id,
                predict_time=datetime.now(),
                predict_wait_time=wait_time,
                accuracy=confidence
            )
            return self.create(db, prediction)

# 新增：存储实时厕位状态
def update_stall_real_time(stall_id: str, status: int):
    with get_db_session() as db:
        stall = db.query(Stall).filter(Stall.id == stall_id).first()
        if stall:
            # 将数字状态转换为枚举值
            status_enum = "occupied" if status == 1 else "vacant"
            stall.current_status = status_enum
            stall.last_occupied_time = datetime.now() if status == 1 else stall.last_occupied_time
            db.commit()

# 新增：批量更新厕位状态+存储排队人数
def save_real_time_data(toilet_id: str, stall_status: list, queue_num: int):
    with get_db_session() as db:
        # 1. 批量更新厕位状态
        for stall in stall_status:
            update_stall_real_time(stall["stall_id"], stall["status"])
        # 2. 存储排队人数（RealTimeQueue表：toilet_id, queue_num, create_time）
        queue_record = RealTimeQueue(
            toilet_id=toilet_id,
            queue_num=queue_num,
            create_time=datetime.now()
        )
        db.add(queue_record)
        db.commit()

# 潮汐调度相关方法
def get_real_time_queue(toilet_id: str) -> int:
    """获取实时排队人数"""
    with get_db_session() as db:
        latest_queue = db.query(RealTimeQueue).filter(
            RealTimeQueue.toilet_id == toilet_id
        ).order_by(RealTimeQueue.create_time.desc()).first()
        return latest_queue.queue_num if latest_queue else 0

def get_male_stall_idle_rate(toilet_id: str) -> float:
    """获取男性厕位空闲率"""
    with get_db_session() as db:
        # 查询所有男性厕位
        male_stalls = db.query(Stall).filter(
            Stall.toilet_id == toilet_id,
            Stall.stall_type == "male"
        ).all()
        
        if not male_stalls:
            return 0.0
            
        # 计算空闲率
        total_male_stalls = len(male_stalls)
        vacant_male_stalls = sum(1 for stall in male_stalls if stall.current_status == "vacant")
        return vacant_male_stalls / total_male_stalls if total_male_stalls > 0 else 0.0

def add_tide_log(toilet_id: str, convert_num: int, trigger_condition: str):
    """添加潮汐转换日志"""
    log_id = uuid.uuid4().hex[:32]
    with get_db_session() as db:
        tide_log = TideLog(
            log_id=log_id,
            toilet_id=toilet_id,
            convert_num=convert_num,
            trigger_condition=trigger_condition
        )
        db.add(tide_log)
        db.commit()
        return log_id

def update_tide_log_status(toilet_id: str, status: int):
    """更新潮汐日志状态"""
    with get_db_session() as db:
        active_log = db.query(TideLog).filter(
            TideLog.toilet_id == toilet_id,
            TideLog.status == 1
        ).first()
        if active_log:
            active_log.status = status
            active_log.end_time = datetime.now()
            db.commit()

def get_active_tide_log(toilet_id: str):
    """获取当前活跃的潮汐日志"""
    with get_db_session() as db:
        return db.query(TideLog).filter(
            TideLog.toilet_id == toilet_id,
            TideLog.status == 1
        ).first()