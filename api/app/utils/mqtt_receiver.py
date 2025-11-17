from paho.mqtt import client as mqtt_client
import json
from app.dao.toilet_dao import save_real_time_data  # 后续在DAO层新增的方法
from dotenv import load_dotenv
import os

load_dotenv()  # 加载基础版已有的.env文件（硬件方提供的MQTT地址/端口）

# MQTT配置（硬件方提供，基础版.env中新增这3个变量）
MQTT_BROKER = os.getenv("MQTT_BROKER", "192.168.1.100")
MQTT_PORT = int(os.getenv("MQTT_PORT", "1883"))
MQTT_TOPIC = os.getenv("MQTT_TOPIC", "yt_f1/toilet/data")  # 银泰负一楼数据主题
MQTT_CLIENT_ID = f"toilet_system_{int(os.urandom(4).hex(), 16)}"

def connect_mqtt() -> mqtt_client:
    def on_connect(client, userdata, flags, rc, properties=None):
        if rc == 0:
            print("✅ MQTT已连接（硬件数据接收通道打开）")
            client.subscribe(MQTT_TOPIC)  # 订阅硬件数据主题
        else:
            print(f"❌ MQTT连接失败，错误码：{rc}（开发阶段可忽略）")

    def on_message(client, userdata, msg):
        # 解析硬件推送的JSON数据（硬件方格式：{"toilet_id":"yt_f1","stalls":[{"stall_id":"yt_f1_f01","status":1},{"stall_id":"yt_f1_f02","status":0}],"queue_num":5}）
        try:
            data = json.loads(msg.payload.decode())
            # 调用DAO层方法存储到数据库（后续在toilet_dao.py中实现）
            save_real_time_data(
                toilet_id=data["toilet_id"],
                stall_status=data["stalls"],
                queue_num=data["queue_num"]
            )
            print(f"📥 接收并存储硬件数据：{data}")
        except Exception as e:
            print(f"❌ 处理MQTT消息时出错：{e}")

    # 修复MQTT客户端初始化问题
    client = mqtt_client.Client(
        callback_api_version=mqtt_client.CallbackAPIVersion.VERSION2,
        client_id=MQTT_CLIENT_ID
    )
    client.on_connect = on_connect
    client.on_message = on_message  # 接收数据后的处理函数
    
    # 分离主机和端口
    if "://" in MQTT_BROKER:
        broker_address = MQTT_BROKER.split("://")[1]
    else:
        broker_address = MQTT_BROKER
    
    # 新增：捕获连接异常，不影响服务启动
    try:
        client.connect(broker_address, MQTT_PORT)
    except Exception as e:
        print(f"⚠️ 开发阶段MQTT连接失败：{str(e)}（仅硬件数据接收功能暂不可用，核心接口不受影响）")
    return client

def start_mqtt_service():
    client = connect_mqtt()
    client.loop_start()  # 后台运行MQTT接收服务
    return client