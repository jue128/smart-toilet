export interface ToiletTideScheduleResult {
  status: string;
  action: "convert" | "recover" | "none";
  convert_num: number;
  reason: string;
  log_id: string;
}

export interface ToiletNlpAnswer {
  answer: string;
}

export interface ToiletApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface NlpQueryRequest {
  query: string;
}