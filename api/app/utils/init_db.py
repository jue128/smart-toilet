import sys
import os

# 添加项目根目录到Python路径
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..'))

from app.dao.models.toilet_model import Base
from app.dao.base_dao import engine
from sqlalchemy.exc import SQLAlchemyError

def init_db():
    try:
        # 创建所有数据库表（基于models中定义的模型）
        Base.metadata.create_all(bind=engine)
        print("✅ 数据库表创建成功！已生成toilet、stall、ai_prediction、real_time_queue四张表")
    except SQLAlchemyError as e:
        print(f"❌ 数据库表创建失败：{str(e)}")
        print("请检查：1. MySQL服务是否启动 2. .env文件中数据库配置是否正确 3. 数据库smart_toilet是否已创建")

if __name__ == "__main__":
    init_db()