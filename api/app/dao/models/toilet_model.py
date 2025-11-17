from sqlalchemy import Column, String, Integer, Float, DateTime, Enum
from sqlalchemy.ext.declarative import declarative_base
import uuid
from datetime import datetime
import enum

Base = declarative_base()

# 生成UUID（数据库主键）
def gen_uuid():
    return str(uuid.uuid4())

# 获取当前时间
def cst_now():
    return datetime.now()

# 厕位类型枚举
class StallType(str, enum.Enum):
    MALE = "male"       # 男厕
    FEMALE = "female"   # 女厕
    DISABLED = "disabled"  # 无障碍
    TIDE = "tide"       # 潮汐厕位

# 厕位状态枚举
class StallStatus(str, enum.Enum):
    OCCUPIED = "occupied"    # 被占用
    VACANT = "vacant"        # 空闲
    MAINTENANCE = "maintenance"  # 维护中

# 厕所状态枚举
class ToiletStatus(str, enum.Enum):
    NORMAL = "normal"    # 正常
    FULL = "full"        # 满员
    MAINTENANCE = "maintenance"  # 维护中

# 厕所表
class Toilet(Base):
    __tablename__ = "toilet"
    id = Column(String(36), primary_key=True, default=gen_uuid, comment="厕所ID")
    location = Column(String(200), nullable=False, comment="位置，如XX商场3楼")
    floor = Column(String(20), comment="楼层")
    total_stalls = Column(Integer, nullable=False, comment="总厕位数量")
    current_status = Column(Enum(ToiletStatus), default=ToiletStatus.NORMAL, comment="当前状态")
    avg_wait_time = Column(Float, default=0, comment="平均等待时间(分钟)")
    created_at = Column(DateTime, default=cst_now, comment="创建时间")
    updated_at = Column(DateTime, default=cst_now, onupdate=cst_now, comment="更新时间")

# 厕位表
class Stall(Base):
    __tablename__ = "stall"
    id = Column(String(36), primary_key=True, default=gen_uuid, comment="厕位ID")
    toilet_id = Column(String(36), nullable=False, comment="所属厕所ID")
    stall_type = Column(Enum(StallType), nullable=False, comment="厕位类型")
    current_status = Column(Enum(StallStatus), default=StallStatus.VACANT, comment="当前状态")
    last_occupied_time = Column(DateTime, comment="最后被占用时间")
    sensor_id = Column(String(100), comment="传感器ID")
    is_tide_converted = Column(Integer, default=0, comment="是否潮汐转换（0-否，1-是）")
    converted_to = Column(Enum(StallType), comment="转换后类型")
    created_at = Column(DateTime, default=cst_now, comment="创建时间")
    updated_at = Column(DateTime, default=cst_now, onupdate=cst_now, comment="更新时间")

# 实时排队人数表
class RealTimeQueue(Base):
    __tablename__ = "real_time_queue"
    id = Column(String(36), primary_key=True, default=gen_uuid, comment="记录ID")
    toilet_id = Column(String(36), nullable=False, comment="厕所ID")
    queue_num = Column(Integer, nullable=False, comment="排队人数")
    create_time = Column(DateTime, default=cst_now, comment="创建时间")

# 潮汐转换日志表
class TideLog(Base):
    __tablename__ = "tide_log"  # 潮汐转换日志表（方案3.3核心表）
    log_id = Column(String(32), primary_key=True, index=True)
    toilet_id = Column(String(32), index=True, comment="银泰负一楼ID：yt_f1")
    convert_num = Column(Integer, comment="转换厕位数：正数=转为女厕，负数=恢复男厕")
    trigger_condition = Column(String(128), comment="触发条件：如女厕排队≥5人")
    start_time = Column(DateTime, default=datetime.now)
    end_time = Column(DateTime, nullable=True)
    status = Column(Integer, default=1, comment="1=执行中，0=已结束")

# AI预测结果表
class AiPrediction(Base):
    __tablename__ = "ai_prediction"
    id = Column(String(36), primary_key=True, default=gen_uuid, comment="预测ID")
    toilet_id = Column(String(36), nullable=False, comment="厕所ID")
    predict_time = Column(DateTime, nullable=False, comment="预测时间点")
    predict_wait_time = Column(Float, comment="预测等待时间(分钟)")
    accuracy = Column(Float, comment="预测准确率")
    created_at = Column(DateTime, default=cst_now, comment="创建时间")