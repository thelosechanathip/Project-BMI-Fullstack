import { z } from "zod";

export const measurementSchema = z.object({
  person_id: z.number().int().positive(),
  weight: z.coerce
    .number({ invalid_type_error: "กรุณากรอกน้ำหนัก" })
    .positive("น้ำหนักต้องมากกว่า 0")
    .max(500, "น้ำหนักไม่ถูกต้อง"),
  height: z.coerce
    .number({ invalid_type_error: "กรุณากรอกส่วนสูง" })
    .positive("ส่วนสูงต้องมากกว่า 0")
    .max(300, "ส่วนสูงไม่ถูกต้อง"),
  waist: z.coerce
    .number({ invalid_type_error: "กรุณากรอกรอบเอว" })
    .positive("รอบเอวต้องมากกว่า 0")
    .max(300, "รอบเอวไม่ถูกต้อง"),
});

export type MeasurementInput = z.infer<typeof measurementSchema>;

// ─── Response types ───────────────────────────────────────────────────────────
export interface MeasurementResponse {
  id: number;
  person_id: number;
  weight: number;
  height: number;
  waist: number;
  bmi: number;
  bmi_category: string;
  created_at: string;
}

export interface MeasurementWithBMI extends MeasurementResponse {
  interpretation: string;
}

export interface PaginatedMeasurements {
  total: number;
  page: number;
  size: number;
  results: MeasurementResponse[];
}
