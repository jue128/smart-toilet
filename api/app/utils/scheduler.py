from apscheduler.schedulers.background import BackgroundScheduler
from app.service.toilet_service import ToiletService

def start_tide_scheduler():
    """每5分钟自动执行一次潮汐调度（方案4.2实时性要求）"""
    scheduler = BackgroundScheduler()
    service = ToiletService()
    scheduler.add_job(service.trigger_tide_schedule, "interval", minutes=5)
    scheduler.start()
    print("⏰ 潮汐调度定时任务已启动（每5分钟执行一次）")