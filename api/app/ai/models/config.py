from dotenv import load_dotenv
import os

load_dotenv()  # 复用项目已有的.env文件

# Llama 2模型配置（开发阶段用4-bit量化版，CPU可运行）
LLAMA_CONFIG = {
    "model_path": os.getenv("LLAMA_MODEL_PATH", "api/app/ai/models/llama-2-7b-chat.ggmlv3.q4_0.bin"),
    "n_ctx": 512,  # 上下文长度（控制解析能力）
    "n_threads": 4,  # 线程数（根据电脑CPU核心调整，加快响应）
    "temperature": 0.1  # 降低随机性，确保意图解析准确
}

# 支持的查询意图（限定场景，避免解析混乱）
SUPPORTED_INTENTS = {
    "queue_time": "查询排队时间",
    "toilet_recommend": "推荐厕位",
    "tide_status": "查询潮汐厕位状态"
}