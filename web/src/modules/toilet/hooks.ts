"use client";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { toiletApi } from "./api";
import type {
  ToiletTideScheduleResult,
  ToiletNlpAnswer,
  NlpQueryRequest,
} from "./types";

// 获取厕所实时状态（关联潮汐调度）
export function useToiletRealTime(useMock: boolean = true) {
  const fetcher = () => toiletApi.triggerTideSchedule(useMock);
  return useSWR<ToiletTideScheduleResult>("/toilet:real-time", fetcher);
}

// 自然语言查询Hook
export function useToiletNlpQuery() {
  const { trigger, isMutating } = useSWRMutation(
    ["/toilet", "nlp-query"],
    async (_key: unknown, { arg }: { arg: NlpQueryRequest }) => {
      return await toiletApi.nlpQuery(arg);
    }
  );
  return {
    queryToilet: (payload: NlpQueryRequest) => trigger(payload),
    isQuerying: isMutating,
  };
}