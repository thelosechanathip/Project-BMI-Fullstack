"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { measurementSchema, MeasurementInput } from "@/schemas/measurement-schema";
import { MeasurementWithBMI } from "@/schemas/measurement-schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Scale } from "lucide-react";
import { useState } from "react";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { usePersonStore } from "@/store/person-store";

interface MeasurementFormProps {
  personId: number;
  personName: string;
  onSuccess: (result: MeasurementWithBMI) => void;
}

export function MeasurementForm({
  personId,
  personName,
  onSuccess,
}: MeasurementFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { setLastBMIResult } = usePersonStore();

  const form = useForm<MeasurementInput>({
    resolver: zodResolver(measurementSchema),
    defaultValues: {
      person_id: personId,
      weight: undefined,
      height: undefined,
      waist: undefined,
    },
  });

  const onSubmit = async (values: MeasurementInput) => {
    setIsLoading(true);
    try {
      const res = await apiClient.post<MeasurementWithBMI>("/measurements/", values);
      const result = res.data;
      setLastBMIResult(result);
      onSuccess(result);
      toast.success("บันทึกข้อมูลสำเร็จ", {
        description: `BMI: ${result.bmi} — ${result.bmi_category}`,
      });
      form.reset({ person_id: personId });
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด", {
        description: err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-teal-200 shadow-md">
      <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-t-xl">
        <CardTitle className="flex items-center gap-2 text-teal-700">
          <Scale className="h-5 w-5" />
          บันทึกการวัด — {personName}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>น้ำหนัก (kg) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="เช่น 65.5"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ส่วนสูง (cm) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="เช่น 170"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="waist"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>รอบเอว (cm) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="เช่น 80"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  กำลังบันทึก...
                </>
              ) : (
                "บันทึกและคำนวณ BMI"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
