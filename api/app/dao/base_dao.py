from typing import Optional, List
from sqlalchemy.orm import Session
from contextlib import contextmanager
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# 加载环境变量（.env文件中的数据库配置）
load_dotenv()

# 数据库连接URL和引擎
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "mysql+mysqlconnector://root:yq20060208@localhost:3306/smart_toilet")
engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)

# 数据库连接上下文管理器（自动管理连接的打开和关闭）
@contextmanager
def get_db_session():
    """提供数据库会话的上下文管理器"""
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 基础DAO类（所有数据访问类的父类）
class BaseDao:
    def __init__(self, model):
        self.model = model  # 关联对应的数据库模型

    def get_by_id(self, db: Session, obj_id: str) -> Optional[object]:
        return db.query(self.model).filter(self.model.id == obj_id).first()

    def create(self, db: Session, obj) -> object:
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    def update(self, db: Session, obj) -> object:
        db.commit()
        db.refresh(obj)
        return obj

    def delete(self, db: Session, obj) -> bool:
        db.delete(obj)
        db.commit()
        return True

    def get_all(self, db: Session) -> List[object]:
        return db.query(self.model).all()