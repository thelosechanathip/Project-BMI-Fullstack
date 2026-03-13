import { z } from "zod";

export const addressSchema = z.object({
  house_number: z.string().max(50).optional().or(z.literal("")),
  village: z.string().max(200).optional().or(z.literal("")),
  subdistrict: z.string().max(200).optional().or(z.literal("")),
  district: z.string().max(200).optional().or(z.literal("")),
  province: z.string().max(200).optional().or(z.literal("")),
});

export const measurementInPersonSchema = z.object({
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

export const personCreateSchema = z.object({
  first_name: z.string().min(1, "กรุณากรอกชื่อ").max(100),
  last_name: z.string().min(1, "กรุณากรอกนามสกุล").max(100),
  age: z.coerce
    .number({ invalid_type_error: "กรุณากรอกอายุ" })
    .int()
    .min(0, "อายุต้องไม่ติดลบ")
    .max(150, "อายุไม่ถูกต้อง"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], {
    errorMap: () => ({ message: "กรุณาเลือกเพศ" }),
  }),
  underlying_disease: z.string().max(1000).optional().or(z.literal("")),
  affiliation: z.string().max(200).optional().or(z.literal("")),
  address: addressSchema,
  measurement: measurementInPersonSchema,
});

export type PersonCreateInput = z.infer<typeof personCreateSchema>;
export type AddressInput = z.infer<typeof addressSchema>;

// ─── Response types mirroring backend schemas ─────────────────────────────────
export interface AddressResponse {
  id: number;
  person_id: number;
  house_number?: string;
  village?: string;
  subdistrict?: string;
  district?: string;
  province?: string;
}

export interface PersonSummary {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  affiliation?: string;
  created_at: string;
}

export interface PersonResponse extends PersonSummary {
  underlying_disease?: string;
  address?: AddressResponse;
}

export interface PaginatedPersons {
  total: number;
  page: number;
  size: number;
  results: PersonSummary[];
}
