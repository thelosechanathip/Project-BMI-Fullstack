"use client";

import { useState, useCallback } from "react";
import { usePersonStore } from "@/store/person-store";
import { PersonForm } from "@/components/person-form";
import { MeasurementForm } from "@/components/measurement-form";
import { BMIResult } from "@/components/bmi-result";
import { PersonSummary, PersonResponse } from "@/schemas/person-schema";
import { MeasurementWithBMI, MeasurementResponse } from "@/schemas/measurement-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  UserPlus,
  X,
  History,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Activity,
} from "lucide-react";
import apiClient from "@/lib/axios";

type View = "search" | "register" | "measure" | "history";

function getBMIBadgeVariant(category: string) {
  const map: Record<string, string> = {
    Underweight: "bg-blue-100 text-blue-700 border-blue-300",
    Normal: "bg-green-100 text-green-700 border-green-300",
    Overweight: "bg-yellow-100 text-yellow-700 border-yellow-300",
    "Obese Level 1": "bg-orange-100 text-orange-700 border-orange-300",
    "Obese Level 2": "bg-red-100 text-red-700 border-red-300",
  };
  return map[category] ?? "bg-gray-100 text-gray-700 border-gray-300";
}

export default function PersonPage() {
  const {
    searchResults,
    isSearching,
    searchTotal,
    measurements,
    isLoading,
    fetchMeasurements,
    clearSearch,
  } = usePersonStore();

  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("search");
  const [activePerson, setActivePerson] = useState<PersonSummary | null>(null);
  const [bmiResult, setBMIResult] = useState<MeasurementWithBMI | null>(null);
  const [measurePage, setMeasurePage] = useState(1);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearched(true);
    const store = usePersonStore.getState();
    await store.searchPersons(query.trim());
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleClearSearch = () => {
    setQuery("");
    clearSearch();
    setSearched(false);
    setView("search");
    setActivePerson(null);
    setBMIResult(null);
  };

  const handleSelectPerson = (person: PersonSummary) => {
    setActivePerson(person);
    setBMIResult(null);
    setView("measure");
  };

  const handleShowHistory = async (person: PersonSummary) => {
    setActivePerson(person);
    setMeasurePage(1);
    await fetchMeasurements(person.id, 1);
    setView("history");
  };

  const handleHistoryPageChange = async (newPage: number) => {
    if (!activePerson) return;
    setMeasurePage(newPage);
    await fetchMeasurements(activePerson.id, newPage);
  };

  const handleRegisterSuccess = (person: PersonResponse, measurement: MeasurementWithBMI) => {
    setActivePerson(person);
    setBMIResult(measurement);
    setView("measure");
    clearSearch();
    setQuery("");
    setSearched(false);
  };

  const handleMeasureSuccess = (result: MeasurementWithBMI) => {
    setBMIResult(result);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-teal-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg leading-tight">
                ระบบบันทึกข้อมูลสุขภาพ
              </h1>
              <p className="text-xs text-gray-500">Health Service Recording System</p>
            </div>
          </div>
          <Badge variant="outline" className="text-teal-600 border-teal-200 bg-teal-50">
            รพ. / รพสต.
          </Badge>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Search Bar */}
        <Card className="shadow-sm border-teal-100">
          <CardContent className="pt-5 pb-4">
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="person-search"
                  className="pl-9 border-teal-200 focus-visible:ring-teal-400"
                  placeholder="ค้นหาผู้รับบริการด้วยชื่อ หรือนามสกุล..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={isSearching || !query.trim()}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isSearching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span className="ml-1 hidden sm:inline">ค้นหา</span>
              </Button>
              {searched && (
                <Button variant="outline" onClick={handleClearSearch} size="icon">
                  <X className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="outline"
                className="border-teal-300 text-teal-700 hover:bg-teal-50"
                onClick={() => {
                  setView("register");
                  setActivePerson(null);
                  setBMIResult(null);
                }}
              >
                <UserPlus className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">ลงทะเบียนใหม่</span>
              </Button>
            </div>

            {/* Search results summary */}
            {searched && (
              <p className="text-sm text-gray-500 mt-3">
                {isSearching
                  ? "กำลังค้นหา..."
                  : searchResults.length > 0
                  ? `พบ ${searchTotal} รายการที่ตรงกับ "${query}"`
                  : `ไม่พบข้อมูล "${query}" — กรุณาลงทะเบียนใหม่`}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            {/* Search Results Table */}
            {searched && searchResults.length > 0 && view !== "register" && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base text-gray-700">
                    ผลการค้นหา ({searchResults.length} รายการ)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-teal-50">
                        <TableHead className="text-teal-700">ชื่อ-นามสกุล</TableHead>
                        <TableHead className="text-teal-700 text-center">อายุ</TableHead>
                        <TableHead className="text-teal-700">หน่วยงาน</TableHead>
                        <TableHead className="text-teal-700 text-center">จัดการ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {searchResults.map((person) => (
                        <TableRow
                          key={person.id}
                          className="hover:bg-teal-50/50 cursor-pointer transition-colors"
                        >
                          <TableCell className="font-medium">
                            {person.first_name} {person.last_name}
                          </TableCell>
                          <TableCell className="text-center">{person.age}</TableCell>
                          <TableCell className="text-gray-500 text-sm">
                            {person.affiliation || "—"}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1 justify-center">
                              <Button
                                size="sm"
                                className="h-7 text-xs bg-teal-600 hover:bg-teal-700 text-white"
                                onClick={() => handleSelectPerson(person)}
                              >
                                บันทึก
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs border-teal-300 text-teal-700"
                                onClick={() => handleShowHistory(person)}
                              >
                                <History className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Register Form — Case 1 */}
            {view === "register" && (
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-500"
                  onClick={() => setView("search")}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> ย้อนกลับ
                </Button>
                <PersonForm onSuccess={handleRegisterSuccess} />
              </div>
            )}

            {/* Measurement Form — Case 2 */}
            {view === "measure" && activePerson && (
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-500"
                  onClick={() => setView("search")}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> ย้อนกลับ
                </Button>
                <MeasurementForm
                  personId={activePerson.id}
                  personName={`${activePerson.first_name} ${activePerson.last_name}`}
                  onSuccess={handleMeasureSuccess}
                />
              </div>
            )}

            {/* History View */}
            {view === "history" && activePerson && (
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base text-gray-700 flex items-center gap-2">
                    <History className="h-4 w-4 text-teal-600" />
                    ประวัติการวัด — {activePerson.first_name} {activePerson.last_name}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setView("search")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
                    </div>
                  ) : measurements && measurements.results.length > 0 ? (
                    <>
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-teal-50">
                            <TableHead className="text-teal-700 text-sm">วันที่</TableHead>
                            <TableHead className="text-teal-700 text-sm text-right">น้ำหนัก</TableHead>
                            <TableHead className="text-teal-700 text-sm text-right">ส่วนสูง</TableHead>
                            <TableHead className="text-teal-700 text-sm text-right">เอว</TableHead>
                            <TableHead className="text-teal-700 text-sm text-center">BMI</TableHead>
                            <TableHead className="text-teal-700 text-sm">ระดับ</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {measurements.results.map((m: MeasurementResponse) => (
                            <TableRow key={m.id} className="text-sm">
                              <TableCell className="text-gray-500 whitespace-nowrap">
                                {new Date(m.created_at).toLocaleDateString("th-TH")}
                              </TableCell>
                              <TableCell className="text-right">{m.weight}</TableCell>
                              <TableCell className="text-right">{m.height}</TableCell>
                              <TableCell className="text-right">{m.waist}</TableCell>
                              <TableCell className="text-center font-bold">{m.bmi}</TableCell>
                              <TableCell>
                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getBMIBadgeVariant(
                                    m.bmi_category
                                  )}`}
                                >
                                  {m.bmi_category}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {/* Pagination */}
                      {measurements.total > 10 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t">
                          <p className="text-xs text-gray-500">
                            หน้า {measurePage} / {Math.ceil(measurements.total / 10)}
                          </p>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              disabled={measurePage === 1}
                              onClick={() => handleHistoryPageChange(measurePage - 1)}
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              disabled={measurePage >= Math.ceil(measurements.total / 10)}
                              onClick={() => handleHistoryPageChange(measurePage + 1)}
                            >
                              <ChevronRight className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-center text-gray-400 py-8 text-sm">
                      ยังไม่มีประวัติการวัด
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Empty state */}
            {!searched && view === "search" && (
              <Card className="border-dashed border-teal-200 bg-teal-50/30">
                <CardContent className="py-12 text-center">
                  <Search className="h-10 w-10 text-teal-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">ค้นหาผู้รับบริการ</p>
                  <p className="text-sm text-gray-400 mt-1">
                    พิมพ์ชื่อหรือนามสกุล แล้วกด Enter หรือปุ่มค้นหา
                  </p>
                  <Separator className="my-4 max-w-xs mx-auto" />
                  <p className="text-sm text-gray-400">
                    หากไม่พบ กดปุ่ม{" "}
                    <span className="text-teal-600 font-semibold">ลงทะเบียนใหม่</span>
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* RIGHT COLUMN — BMI Result */}
          <div className="space-y-4">
            {bmiResult ? (
              <BMIResult result={bmiResult} />
            ) : (
              <Card className="border-dashed border-teal-200 bg-teal-50/20 min-h-[300px]">
                <CardContent className="flex flex-col items-center justify-center h-full py-16">
                  <Activity className="h-12 w-12 text-teal-200 mb-3" />
                  <p className="text-gray-400 text-sm">ผลการคำนวณ BMI จะแสดงที่นี่</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
