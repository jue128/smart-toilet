from datetime import datetime, timedelta
from app.utils.mock_data import mock_yt_f1_data  # 开发阶段用模拟数据
import numpy as np
from lightgbm import LGBMRegressor
import pandas as pd

# 银泰负一楼配置（可修改）
YT_F1_CONFIG = {
    "toilet_id": "yt_f1",
    "female_queue_threshold": 5,  # 女厕排队≥5人触发转换
    "male_idle_rate_threshold": 0.4,  # 男性空闲率≥40%允许转换
    "max_tide_stalls": 2,  # 最多可转换2个潮汐厕位
    "duration_minutes": 60  # 转换后持续60分钟自动恢复
}

def get_active_tide_log(toilet_id: str):
    """查询当前未结束的潮汐日志"""
    from app.dao.base_dao import get_db_session
    from app.dao.models.tide_log import TideLog
    with get_db_session() as db:
        return db.query(TideLog).filter(
            TideLog.toilet_id == toilet_id,
            TideLog.status == 1
        ).order_by(TideLog.start_time.desc()).first()

def calculate_tide_action(use_mock: bool = True):
    """用简化的模拟数据，不操作数据库"""
    if use_mock:
        mock_data = mock_yt_f1_data(queue_num=6, male_idle_rate=0.5)
        real_queue = mock_data["queue_num"]
        male_idle_rate = mock_data["male_idle_rate"]
    else:
        # 真实环境的数据库查询逻辑（保留）
        from app.dao.toilet_dao import (
            get_real_time_queue,  # 获取实时排队人数
            get_male_stall_idle_rate  # 获取男性厕位空闲率
        )
        real_queue = get_real_time_queue(YT_F1_CONFIG["toilet_id"])
        male_idle_rate = get_male_stall_idle_rate(YT_F1_CONFIG["toilet_id"])
    
    # 判断是否需要转换为女厕
    if real_queue >= YT_F1_CONFIG["female_queue_threshold"] and male_idle_rate >= YT_F1_CONFIG["male_idle_rate_threshold"]:
        # 计算需要转换的数量（取排队缺口和最大可转换数的最小值）
        queue_gap = real_queue - 3  # 目标：排队≤3人
        convert_num = min(queue_gap, YT_F1_CONFIG["max_tide_stalls"])
        return {
            "need_convert": True,
            "convert_num": convert_num,
            "reason": f"触发转换：女厕排队{real_queue}人（≥5人），男性空闲率{male_idle_rate:.0%}（≥40%），需转换{convert_num}个潮汐厕位"
        }
    
    # 3. 判断是否需要恢复为男厕（转换超过duration_minutes）
    active_log = get_active_tide_log(YT_F1_CONFIG["toilet_id"])
    if active_log and (datetime.now() - active_log.start_time) > timedelta(minutes=YT_F1_CONFIG["duration_minutes"]):
        return {
            "need_convert": True,
            "convert_num": -active_log.convert_num,  # 负数表示恢复
            "reason": f"触发恢复：潮汐转换已持续{YT_F1_CONFIG['duration_minutes']}分钟，恢复{active_log.convert_num}个厕位"
        }
    
    return {"need_convert": False, "reason": f"无需操作：当前排队{real_queue}人，男性空闲率{male_idle_rate:.0%}"}

def execute_tide_schedule(use_mock: bool = True):
    """执行潮汐调度，返回结果（硬件方可根据结果控制标识屏）"""
    action = calculate_tide_action(use_mock=use_mock)
    if not action["need_convert"]:
        return {"status": "success", "action": "none", "reason": action["reason"]}
    
    # 如果使用模拟数据，直接返回结果而不写入数据库
    if use_mock:
        return {
            "status": "success",
            "action": "convert" if action["convert_num"] > 0 else "recover",
            "convert_num": abs(action["convert_num"]),
            "reason": action["reason"],
            "log_id": "mock_log_id"  # 模拟日志ID
        }
    
    # 真实环境才写入数据库
    from app.dao.toilet_dao import (
        add_tide_log,  # 新增潮汐日志
        update_tide_log_status  # 更新日志状态为"已结束"
    )
    
    # 记录潮汐日志
    log_data = {
        "toilet_id": YT_F1_CONFIG["toilet_id"],
        "convert_num": action["convert_num"],
        "trigger_condition": action["reason"]
    }
    log_id = add_tide_log(**log_data)  # 调用DAO层方法新增日志
    
    # 若为恢复操作，更新原日志状态
    if action["convert_num"] < 0:
        update_tide_log_status(YT_F1_CONFIG["toilet_id"], status=0)
    
    return {
        "status": "success",
        "action": "convert" if action["convert_num"] > 0 else "recover",
        "convert_num": abs(action["convert_num"]),
        "reason": action["reason"],
        "log_id": log_id
    }

def generate_training_data():
    """生成用于训练的模拟数据"""
    np.random.seed(42)  # 固定随机种子以确保结果可重现
    
    # 生成模拟数据
    data_size = 1000
    female_shortage = np.random.randint(0, 15, data_size)  # 女性厕位缺口 0-15
    male_idle_rate = np.random.uniform(0, 1, data_size)    # 男性空闲率 0-100%
    
    # 根据规则生成目标值
    # 转换数量：女性缺口越多，转换越多，但不超过最大限制(2个)
    convert_num = np.minimum(female_shortage, 2)
    
    # 持续时长：女性缺口越大，持续时间越长，但有一个上限
    duration_hours = np.minimum(0.5 + female_shortage * 0.1, 3.0)  # 最大3小时
    
    # 恢复条件：男性排队时间超过一定阈值时恢复
    # 简化模型：当男性空闲率低于某个阈值时恢复
    recovery_threshold = np.where(male_idle_rate < 0.3, 1, 0)  # 当男性空闲率低于30%时恢复
    
    # 创建DataFrame
    data = pd.DataFrame({
        'female_shortage': female_shortage,
        'male_idle_rate': male_idle_rate,
        'convert_num': convert_num,
        'duration_hours': duration_hours,
        'recovery_threshold': recovery_threshold
    })
    
    return data

def train_tide_model():
    """训练潮汐调度模型"""
    # 生成训练数据
    data = generate_training_data()
    
    # 训练转换数量模型
    X = data[['female_shortage', 'male_idle_rate']]
    y_convert = data['convert_num']
    
    model_convert = LGBMRegressor(n_estimators=100, random_state=42)
    model_convert.fit(X, y_convert)
    
    # 训练持续时长模型
    y_duration = data['duration_hours']
    model_duration = LGBMRegressor(n_estimators=100, random_state=42)
    model_duration.fit(X, y_duration)
    
    return model_convert, model_duration

# 在模块加载时训练模型
model_convert, model_duration = train_tide_model()

def generate_tide_scheme(female_shortage: int, male_idle_rate: float):
    """生成AI潮汐调度方案"""
    # 准备输入数据
    input_data = np.array([[female_shortage, male_idle_rate]])
    
    # 预测转换数量
    predicted_convert_num = model_convert.predict(input_data)[0]
    predicted_convert_num = max(0, min(round(predicted_convert_num), 2))  # 限制在0-2之间
    
    # 预测持续时长
    predicted_duration = model_duration.predict(input_data)[0]
    predicted_duration = max(0.5, min(predicted_duration, 3.0))  # 限制在0.5-3小时之间
    
    # 确定恢复条件
    recovery_condition = "男性空闲率低于30%" if male_idle_rate < 0.3 else "持续时间到达"
    
    return {
        "convert_num": predicted_convert_num,
        "duration_hours": round(predicted_duration, 1),
        "recovery_condition": recovery_condition
    }