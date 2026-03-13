"use client";

import { MeasurementWithBMI } from "@/schemas/measurement-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Activity, Scale, Ruler, Scissors } from "lucide-react";
import { cn } from "@/lib/utils";

interface BMIResultProps {
  result: MeasurementWithBMI;
}

function getBMIColor(category: string): string {
  switch (category) {
    case "Underweight":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "Normal":
      return "bg-green-100 text-green-800 border-green-300";
    case "Overweight":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "Obese Level 1":
      return "bg-orange-100 text-orange-800 border-orange-300";
    case "Obese Level 2":
      return "bg-red-100 text-red-800 border-red-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
}

function getBMIGradient(category: string): string {
  switch (category) {
    case "Underweight":
      return "from-blue-50 to-blue-100 border-blue-200";
    case "Normal":
      return "from-green-50 to-emerald-100 border-green-200";
    case "Overweight":
      return "from-yellow-50 to-amber-100 border-yellow-200";
    case "Obese Level 1":
      return "from-orange-50 to-orange-100 border-orange-200";
    case "Obese Level 2":
      return "from-red-50 to-rose-100 border-red-200";
    default:
      return "from-gray-50 to-gray-100 border-gray-200";
  }
}

export function BMIResult({ result }: BMIResultProps) {
  return (
    <Card
      className={cn(
        "border-2 bg-gradient-to-br transition-all duration-500",
        getBMIGradient(result.bmi_category)
      )}
    >
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg text-gray-700">
          <Activity className="h-5 w-5 text-teal-600" />
          ผลการคำนวณ BMI
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* BMI Value — Large display */}
        <div className="text-center py-4">
          <p className="text-sm font-medium text-gray-500 mb-1">ค่า BMI</p>
          <p className="text-6xl font-extrabold text-gray-800 tracking-tight">
            {result.bmi.toFixed(1)}
          </p>
          <p className="text-sm text-gray-500 mt-1">kg/m²</p>
        </div>

        {/* Category Badge */}
        <div className="flex justify-center">
          <Badge
            className={cn(
              "text-sm font-semibold px-4 py-1.5 border",
              getBMIColor(result.bmi_category)
            )}
          >
            {result.bmi_category} — {result.interpretation}
          </Badge>
        </div>

        <Separator />

        {/* Measurements grid */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="flex flex-col items-center gap-1 bg-white/60 rounded-lg p-3">
            <Scale className="h-4 w-4 text-teal-500" />
            <p className="text-xs text-gray-500">น้ำหนัก</p>
            <p className="font-bold text-gray-800">{result.weight} kg</p>
          </div>
          <div className="flex flex-col items-center gap-1 bg-white/60 rounded-lg p-3">
            <Ruler className="h-4 w-4 text-teal-500" />
            <p className="text-xs text-gray-500">ส่วนสูง</p>
            <p className="font-bold text-gray-800">{result.height} cm</p>
          </div>
          <div className="flex flex-col items-center gap-1 bg-white/60 rounded-lg p-3">
            <Scissors className="h-4 w-4 text-teal-500" />
            <p className="text-xs text-gray-500">รอบเอว</p>
            <p className="font-bold text-gray-800">{result.waist} cm</p>
          </div>
        </div>

        {/* BMI Reference Table */}
        <div className="bg-white/70 rounded-lg p-3 space-y-1">
          <p className="text-xs font-semibold text-gray-600 mb-2">เกณฑ์ BMI (WHO สำหรับคนไทย)</p>
          {[
            { range: "< 18.5", label: "น้ำหนักน้อย", color: "text-blue-600" },
            { range: "18.5 – 22.9", label: "ปกติ", color: "text-green-600" },
            { range: "23.0 – 24.9", label: "น้ำหนักเกิน", color: "text-yellow-600" },
            { range: "25.0 – 29.9", label: "อ้วนระดับ 1", color: "text-orange-600" },
            { range: "≥ 30.0", label: "อ้วนระดับ 2", color: "text-red-600" },
          ].map((row) => (
            <div key={row.range} className="flex justify-between text-xs">
              <span className="text-gray-500 font-mono">{row.range}</span>
              <span className={cn("font-medium", row.color)}>{row.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
