from app.ai.models.config import LLAMA_CONFIG, SUPPORTED_INTENTS
from app.service.toilet_service import ToiletService
from app.ai.tide_scheduler import get_active_tide_log  # 复用潮汐日志查询

# 初始化服务层（获取实时/预测数据）
toilet_service = ToiletService()

# 初始化Llama 2模型（开发阶段忽略模型不存在的报错，用备用逻辑）
try:
    from llama_cpp import Llama
    llm = Llama(
        model_path=LLAMA_CONFIG["model_path"],
        n_ctx=LLAMA_CONFIG["n_ctx"],
        n_threads=LLAMA_CONFIG["n_threads"]
    )
    MODEL_AVAILABLE = True
except Exception as e:
    print(f"⚠️ 开发阶段模型文件未找到，启用备用解析逻辑：{str(e)[:30]}")
    MODEL_AVAILABLE = False

def parse_user_intent(query: str) -> dict:
    """解析用户查询意图：提取位置（仅银泰负一楼）、核心需求（排队/推荐/潮汐状态）"""
    # 模型可用时，用Llama解析；不可用时，用关键词匹配（备用逻辑）
    if MODEL_AVAILABLE:
        prompt = f"""
        任务：从用户查询中提取2个关键信息，输出JSON格式（无多余内容）：
        1. location：仅识别"银泰负一楼"，未识别到填"未知"
        2. intent：仅从{list(SUPPORTED_INTENTS.keys())}中选一个，未识别到填"unknown"
        用户查询：{query}
        示例1：查询"银泰负一楼女厕要等多久"→"location":"银泰负一楼","intent":"queue_time"
        示例2：查询"银泰负一楼推荐哪个厕位"→"location":"银泰负一楼","intent":"toilet_recommend"
        示例3：查询"银泰负一楼现在有几个潮汐厕位开放"→"location":"银泰负一楼","intent":"tide_status"
        """
        # 调用模型解析
        output = llm.create_completion(
            prompt=prompt,
            max_tokens=100,
            stop=["\n"],
            temperature=LLAMA_CONFIG["temperature"]
        )
        # 解析模型输出（容错处理）
        try:
            result = eval(output["choices"][0]["text"].strip())
        except:
            result = {"location": "未知", "intent": "unknown"}
    else:
        # 备用逻辑：关键词匹配（开发阶段无模型也能测试）
        result = {"location": "未知", "intent": "unknown"}
        if "银泰负一楼" in query:
            result["location"] = "银泰负一楼"
            if "等多久" in query or "排队" in query:
                result["intent"] = "queue_time"
            elif "推荐" in query or "哪个" in query:
                result["intent"] = "toilet_recommend"
            elif "潮汐" in query or "开放" in query:
                result["intent"] = "tide_status"
    return result

def generate_answer(query: str) -> str:
    """生成自然语言回答：结合意图+实时/潮汐/预测数据"""
    # 1. 解析意图
    intent_data = parse_user_intent(query)
    if intent_data["location"] != "银泰负一楼":
        return "抱歉，目前仅支持银泰负一楼厕所相关查询~"
    if intent_data["intent"] == "unknown":
        return "抱歉，我没理解你的需求！可以问：'银泰负一楼女厕要等多久'、'推荐厕位'或'潮汐厕位开放情况'~"
    
    # 2. 获取核心数据（复用模拟数据，开发阶段无需硬件）
    # （1）实时排队+预测数据（调用服务层，复用潮汐调度的模拟逻辑）
    tide_schedule_result = toilet_service.trigger_tide_schedule(use_mock=True)
    mock_queue_num = 6  # 从模拟数据中提取（和潮汐调度保持一致）
    predict_wait_time = 8  # 开发阶段固定模拟AI预测时间（真实环境对接预测模型）
    predict_accuracy = 0.85  # 模拟准确率
    
    # （2）潮汐状态数据
    active_tide = get_active_tide_log("yt_f1")
    tide_convert_num = active_tide.convert_num if active_tide else 0
    
    # 3. 按意图生成回答
    if intent_data["intent"] == "queue_time":
        return f"银泰负一楼女厕当前排队{mock_queue_num}人，AI预测等待{int(predict_wait_time)}分钟（准确率{int(predict_accuracy*100)}%）~ 已开放{tide_convert_num}个潮汐厕位缓解排队~"
    elif intent_data["intent"] == "toilet_recommend":
        if mock_queue_num <= 3:
            return f"推荐直接使用银泰负一楼女厕！当前排队{mock_queue_num}人，空闲厕位充足，无需长时间等待~"
        else:
            return f"银泰负一楼女厕当前排队{mock_queue_num}人（需等{int(predict_wait_time)}分钟），推荐前往1楼女厕（模拟无排队，步行2分钟，电梯直达），更节省时间~"
    elif intent_data["intent"] == "tide_status":
        if tide_convert_num > 0:
            return f"银泰负一楼当前开放{tide_convert_num}个潮汐厕位（已转为女厕），预计持续60分钟~ 排队压力已缓解~"
        else:
            return f"银泰负一楼暂无开放的潮汐厕位，当前女厕排队{mock_queue_num}人（未达到转换阈值）~"