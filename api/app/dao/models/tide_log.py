from sqlalchemy import Column, String, DateTime, Integer, Text
from app.dao.models.toilet_model import Base  # 复用基础版的Base模型
from datetime import datetime
import uuid

class TideLog(Base):
    """潮汐厕位转换日志表（记录每次转换的触发条件、数量、时间）"""
    __tablename__ = "tide_log"
    
    log_id = Column(String(32), primary_key=True, default=lambda: uuid.uuid4().hex[:32])
    toilet_id = Column(String(32), index=True, comment="厕所ID（银泰负一楼固定为'yt_f1'）")
    convert_num = Column(Integer, comment="转换数量：正数=转为女厕，负数=恢复男厕")
    trigger_condition = Column(Text, comment="触发条件（如'女厕排队6人，男性空闲率50%'）")
    start_time = Column(DateTime, default=datetime.now, comment="转换开始时间")
    end_time = Column(DateTime, nullable=True, comment="转换结束时间（恢复时填充）")
    status = Column(Integer, default=1, comment="状态：1=执行中，0=已结束")