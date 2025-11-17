from datetime import datetime
from app.dao.toilet_dao import save_real_time_data  # 复用第一步的存储方法

def mock_yt_f1_data(queue_num: int = 5, male_idle_rate: float = 0.4):
    """简化版：开发阶段直接返回模拟数据，不写数据库（加快响应）"""
    return {
        "toilet_id": "yt_f1",
        "stall_status": [
            {"stall_id": "yt_f1_f01", "status": 1},
            {"stall_id": "yt_f1_f02", "status": 1},
            {"stall_id": "yt_f1_f03", "status": 1},
            {"stall_id": "yt_f1_f04", "status": 0},
            {"stall_id": "yt_f1_f05", "status": 0},
            {"stall_id": "yt_f1_f06", "status": 0},
            {"stall_id": "yt_f1_t01", "status": 0},
            {"stall_id": "yt_f1_t02", "status": 0}
        ],
        "queue_num": queue_num,
        "male_idle_rate": male_idle_rate
    }
