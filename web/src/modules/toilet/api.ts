import { api } from "@/lib/api/requests";
import { TOILET_API } from "./endpoints";
import type {
  ToiletTideScheduleResult,
  ToiletNlpAnswer,
  NlpQueryRequest,
  ToiletApiResponse,
} from "./types";

export const toiletApi = {
  // 触发潮汐调度（获取实时状态，开发阶段默认用模拟数据）
  async triggerTideSchedule(useMock: boolean = true): Promise<ToiletTideScheduleResult> {
    const response = await api.post<ToiletApiResponse<ToiletTideScheduleResult>>(
      TOILET_API.tideSchedule,
      null,
      { params: { use_mock: useMock } }
    );
    return response.data.data;
  },

  // 自然语言查询接口
  async nlpQuery(payload: NlpQueryRequest): Promise<ToiletNlpAnswer> {
    const response = await api.post<ToiletApiResponse<ToiletNlpAnswer>, NlpQueryRequest>(
      TOILET_API.nlpQuery,
      payload
    );
    return response.data.data;
  },
};