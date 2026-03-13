"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personCreateSchema, PersonCreateInput } from "@/schemas/person-schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { usePersonStore } from "@/store/person-store";
import { MeasurementWithBMI } from "@/schemas/measurement-schema";
import { PersonResponse } from "@/schemas/person-schema";

interface PersonFormProps {
  onSuccess: (person: PersonResponse, measurement: MeasurementWithBMI) => void;
}

interface RegisterResponse {
  person: PersonResponse;
  measurement: MeasurementWithBMI;
  message: string;
}

export function PersonForm({ onSuccess }: PersonFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { setLastBMIResult } = usePersonStore();

  const form = useForm<PersonCreateInput>({
    resolver: zodResolver(personCreateSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      age: undefined,
      gender: undefined,
      underlying_disease: "",
      affiliation: "",
      address: {
        house_number: "",
        village: "",
        subdistrict: "",
        district: "",
        province: "",
      },
      measurement: {
        weight: undefined,
        height: undefined,
        waist: undefined,
      },
    },
  });

  const onSubmit = async (values: PersonCreateInput) => {
    setIsLoading(true);
    try {
      const res = await apiClient.post<RegisterResponse>("/persons/", values);
      const { person, measurement } = res.data;
      setLastBMIResult(measurement);
      onSuccess(person, measurement);
      toast.success("ลงทะเบียนสำเร็จ!", {
        description: `${person.first_name} ${person.last_name} — BMI: ${measurement.bmi} (${measurement.bmi_category})`,
      });
      form.reset();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด", {
        description: err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg border-teal-200">
      <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-t-xl text-white">
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          ลงทะเบียนผู้รับบริการใหม่
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Info Section */}
            <div>
              <h3 className="text-sm font-semibold text-teal-700 uppercase tracking-wide mb-3">
                ข้อมูลส่วนตัว
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อ *</FormLabel>
                      <FormControl>
                        <Input placeholder="ชื่อ" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>นามสกุล *</FormLabel>
                      <FormControl>
                        <Input placeholder="นามสกุล" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>อายุ (ปี) *</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="อายุ" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เพศ *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกเพศ" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MALE">ชาย</SelectItem>
                          <SelectItem value="FEMALE">หญิง</SelectItem>
                          <SelectItem value="OTHER">อื่นๆ</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="affiliation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>หน่วยงาน</FormLabel>
                      <FormControl>
                        <Input placeholder="เช่น รพ., รพสต." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="underlying_disease"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>โรคประจำตัว</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="ระบุโรคประจำตัว (ถ้ามี)"
                          className="resize-none"
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Address Section */}
            <div>
              <h3 className="text-sm font-semibold text-teal-700 uppercase tracking-wide mb-3">
                ที่อยู่
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="address.house_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>บ้านเลขที่</FormLabel>
                      <FormControl>
                        <Input placeholder="บ้านเลขที่" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address.village"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>หมู่บ้าน</FormLabel>
                      <FormControl>
                        <Input placeholder="หมู่บ้าน / หมู่ที่" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address.subdistrict"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ตำบล</FormLabel>
                      <FormControl>
                        <Input placeholder="ตำบล / แขวง" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address.district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>อำเภอ</FormLabel>
                      <FormControl>
                        <Input placeholder="อำเภอ / เขต" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address.province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>จังหวัด</FormLabel>
                      <FormControl>
                        <Input placeholder="จังหวัด" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Measurement Section */}
            <div>
              <h3 className="text-sm font-semibold text-teal-700 uppercase tracking-wide mb-3">
                ข้อมูลสุขภาพเบื้องต้น
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="measurement.weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>น้ำหนัก (kg) *</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="65.5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="measurement.height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ส่วนสูง (cm) *</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="170" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="measurement.waist"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>รอบเอว (cm) *</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="80" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  กำลังบันทึก...
                </>
              ) : (
                "ลงทะเบียนและคำนวณ BMI"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
