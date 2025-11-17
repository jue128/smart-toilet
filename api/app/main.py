from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.controller import toilet_router
from app.ai import tide_scheduler_router
import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 创建FastAPI实例
app = FastAPI(
    title="智慧厕所管理系统",
    description="银泰AI厕所项目，包含厕位潮汐调度、AI预测、NLP问答等功能",
    version="1.0.0"
)

# 添加CORS中间件，允许跨域请求
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # 允许前端开发服务器地址
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有HTTP方法
    allow_headers=["*"],  # 允许所有请求头
)

# 注册路由
app.include_router(toilet_router.router)
app.include_router(tide_scheduler_router.router)

# 新增：注册保洁端路由
try:
    from app.cleaner.cleaner_handler import router as cleaner_router
    app.include_router(cleaner_router)
except ImportError as e:
    print(f"未能导入保洁端路由: {e}")

# 新增：注册AI预测模型更新路由
try:
    from app.ai.prediction_update import router as prediction_router
    app.include_router(prediction_router)
except ImportError as e:
    print(f"未能导入AI预测模型更新路由: {e}")

@app.get("/")
async def root():
    """
    根路径欢迎信息
    """
    return {
        "message": "欢迎使用银泰AI智慧厕所系统！", 
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)