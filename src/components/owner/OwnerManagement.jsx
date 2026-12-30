import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, FileCheck, Brain, Video, Save, BarChart3 as BarChart3Icon } from "lucide-react";
import AdminUnitManager from "@/components/admin/AdminUnitManager";
import AdminFlashcardManager from "@/components/admin/AdminFlashcardManager";
import AdminExamManager from "@/components/admin/AdminExamManager";
import OwnerLessonGenerator from "@/components/owner/OwnerLessonGenerator";
import OwnerContentExporter from "@/components/owner/OwnerContentExporter";
import OwnerBookManager from "@/components/owner/OwnerBookManager";
import OwnerExamGenerator from "@/components/owner/OwnerExamGenerator";
import { Sparkles, Download, Library } from "lucide-react";
import { TOTAL_EXAM_QUESTIONS } from "@/data/examQuestions";

/**
 * قسم إدارة المحتوى داخل صفحة المالك — يضم الدورات والوحدات والفلاش كاردز والامتحانات.
 * مطابق لمنطق لوحة الإدارة، لكن مدمج داخل لوحة المالك ليُدار كل شيء من مكان واحد.
 */
export default function OwnerManagement() {
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [counts, setCounts] = useState({ units: 0, flashcards: 0, questions: 0 });
  const [editingCourse, setEditingCourse] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const allCourses = await base44.entities.Course.list();
        setCourses(allCourses);
        if (allCourses.length > 0) setSelectedCourseId(allCourses[0].id);
        const units = await base44.entities.Unit.list();
        const flashcards = await base44.entities.FlashCard.list();
        const questions = await base44.entities.Question.list();
        setCounts({ units: units.length, flashcards: flashcards.length, questions: questions.length });
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    })();
  }, []);

  async function saveCourse(course) {
    setSaving(true);
    try {
      await base44.entities.Course.update(course.id, {
        price: course.price,
        description: course.description,
        is_active: course.is_active,
      });
      setCourses(prev => prev.map(c => (c.id === course.id ? { ...c, ...course } : c)));
      setEditingCourse(null);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0a1f56] rounded-full animate-spin" />
      </div>
    );
  }

  const tabs = [
    { key: "overview", label: "نظرة عامة", icon: BarChart3Icon },
    { key: "courses", label: "الدورات", icon: BookOpen },
    { key: "units", label: "الوحدات والفيديوهات", icon: Video },
    { key: "flashcards", label: "الفلاش كاردز", icon: Brain },
    { key: "questions", label: "الامتحانات", icon: FileCheck },
    { key: "exams", label: "امتحانات فريدة (AI)", icon: FileCheck },
    { key: "lessons", label: "توليد الدروس (20 دقيقة)", icon: Sparkles },
    { key: "books", label: "الكتب العلمية (5 أجزاء)", icon: Library },
    { key: "export", label: "تحميل المحتوى (Word)", icon: Download },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden" dir="rtl">
      {/* tabs */}
      <div className="border-b border-slate-200 px-2 sm:px-4 bg-slate-50/70">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition ${activeTab === t.key ? "border-[#0a1f56] text-[#0a1f56]" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 sm:p-6">
        {activeTab === "overview" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "الدورات", val: courses.length, icon: BookOpen, color: "bg-blue-50 text-blue-700" },
              { label: "الوحدات", val: counts.units, icon: Video, color: "bg-emerald-50 text-emerald-700" },
              { label: "الفلاش كاردز", val: counts.flashcards, icon: Brain, color: "bg-amber-50 text-amber-700" },
              { label: "الأسئلة", val: TOTAL_EXAM_QUESTIONS, icon: FileCheck, color: "bg-violet-50 text-violet-700" },
            ].map(s => (
              <div key={s.label} className="rounded-xl border border-slate-200 p-5 bg-white">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="text-3xl font-bold text-slate-900 font-heading">{s.val}</div>
                <div className="text-slate-500 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "courses" && (
          <div className="space-y-4">
            {courses.map(course => (
              <div key={course.id} className="rounded-xl border border-slate-200 p-5 bg-white">
                {editingCourse?.id === course.id ? (
                  <div className="space-y-3">
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <Label className="text-slate-600 text-xs mb-1">السعر (ريال)</Label>
                        <Input type="number" value={editingCourse.price || 0}
                          onChange={e => setEditingCourse({ ...editingCourse, price: parseFloat(e.target.value) })}
                          className="bg-white border-slate-300 text-slate-900" />
                      </div>
                      <div>
                        <Label className="text-slate-600 text-xs mb-1">الحالة</Label>
                        <select className="w-full rounded-md bg-white border border-slate-300 text-slate-900 px-3 py-2 text-sm"
                          value={editingCourse.is_active ? "active" : "inactive"}
                          onChange={e => setEditingCourse({ ...editingCourse, is_active: e.target.value === "active" })}>
                          <option value="active">مفعّل</option>
                          <option value="inactive">معطّل</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-xs mb-1">الوصف</Label>
                      <Textarea value={editingCourse.description || ""}
                        onChange={e => setEditingCourse({ ...editingCourse, description: e.target.value })}
                        className="bg-white border-slate-300 text-slate-900" rows={3} />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" disabled={saving} onClick={() => saveCourse(editingCourse)} className="bg-[#0a1f56] hover:bg-[#12306f] text-white">
                        <Save className="w-4 h-4 ml-1" /> {saving ? "جاري الحفظ..." : "حفظ"}
                      </Button>
                      <Button size="sm" variant="outline" className="border-slate-300 text-slate-600 hover:bg-slate-50" onClick={() => setEditingCourse(null)}>إلغاء</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">{course.title}</h3>
                      <p className="text-slate-500 text-xs mt-1">{course.certificate_type} · {course.course_type === "main" ? "دورة تعليمية" : "محاكاة امتحان"}</p>
                      <p className="text-[#b0761a] font-bold text-sm mt-1">{course.price} ر.س</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-slate-300 text-slate-600 hover:bg-slate-50" onClick={() => setEditingCourse(course)}>تعديل</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === "units" && (
          <AdminUnitManager courses={courses} selectedCourseId={selectedCourseId} setSelectedCourseId={setSelectedCourseId} />
        )}
        {activeTab === "flashcards" && (
          <AdminFlashcardManager courses={courses} selectedCourseId={selectedCourseId} setSelectedCourseId={setSelectedCourseId} />
        )}
        {activeTab === "questions" && (
          <AdminExamManager courses={courses} selectedCourseId={selectedCourseId} setSelectedCourseId={setSelectedCourseId} />
        )}
        {activeTab === "exams" && (
          <OwnerExamGenerator courses={courses} />
        )}
        {activeTab === "lessons" && (
          <OwnerLessonGenerator />
        )}
        {activeTab === "books" && (
          <OwnerBookManager />
        )}
        {activeTab === "export" && (
          <OwnerContentExporter />
        )}
      </div>
    </div>
  );
}
