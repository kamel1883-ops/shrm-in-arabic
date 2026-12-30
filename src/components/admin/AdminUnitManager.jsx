import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Save } from "lucide-react";

export default function AdminUnitManager({ courses, selectedCourseId, setSelectedCourseId }) {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newUnit, setNewUnit] = useState({ title: "", description: "", order: 1, video_url: "", video_duration_minutes: 0 });
  const [uploading, setUploading] = useState(false);

  const loadUnits = useCallback(async () => {
    if (!selectedCourseId) return;
    setLoading(true);
    try {
      const data = await base44.entities.Unit.filter({ course_id: selectedCourseId }, "order", 50);
      setUnits(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [selectedCourseId]);

  useEffect(() => { loadUnits(); }, [loadUnits]);

  async function handleUploadVideo(file) {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setNewUnit(prev => ({ ...prev, video_url: file_url }));
    } catch (e) { console.error(e); }
    setUploading(false);
  }

  async function addUnit() {
    if (!newUnit.title) return;
    try {
      await base44.entities.Unit.create({ ...newUnit, course_id: selectedCourseId });
      setNewUnit({ title: "", description: "", order: units.length + 1, video_url: "", video_duration_minutes: 0 });
      setAdding(false);
      loadUnits();
    } catch (e) { console.error(e); }
  }

  async function deleteUnit(id) {
    if (!confirm("هل أنت متأكد من حذف هذه الوحدة؟")) return;
    try { await base44.entities.Unit.delete(id); loadUnits(); } catch (e) { console.error(e); }
  }

  async function updateUnitVideo(unit, videoUrl) {
    try { await base44.entities.Unit.update(unit.id, { video_url: videoUrl }); loadUnits(); } catch (e) { console.error(e); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 min-w-0 max-w-full">
          <select className="rounded-lg bg-white border border-slate-300 text-slate-900 px-3 py-2 text-sm max-w-full" value={selectedCourseId || ""} onChange={e => setSelectedCourseId(e.target.value)}>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white" onClick={() => setAdding(!adding)}>
          <Plus className="w-4 h-4 ml-1" /> إضافة وحدة
        </Button>
      </div>

      {adding && (
        <div className="rounded-xl border border-slate-200 p-5 space-y-3 bg-slate-50/60">
          <div>
            <Label className="text-slate-600 text-xs mb-1">عنوان الوحدة</Label>
            <Input value={newUnit.title} onChange={e => setNewUnit({ ...newUnit, title: e.target.value })} className="bg-white border-slate-300 text-slate-900" placeholder="مثال: الوحدة الأولى - مقدمة في HR" />
          </div>
          <div>
            <Label className="text-slate-600 text-xs mb-1">الوصف</Label>
            <Textarea value={newUnit.description} onChange={e => setNewUnit({ ...newUnit, description: e.target.value })} className="bg-white border-slate-300 text-slate-900" rows={2} placeholder="وصف مختصر لمحتوى الوحدة" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-600 text-xs mb-1">الترتيب</Label>
              <Input type="number" value={newUnit.order} onChange={e => setNewUnit({ ...newUnit, order: parseInt(e.target.value) })} className="bg-white border-slate-300 text-slate-900" />
            </div>
            <div>
              <Label className="text-slate-600 text-xs mb-1">مدة الفيديو (دقيقة)</Label>
              <Input type="number" value={newUnit.video_duration_minutes} onChange={e => setNewUnit({ ...newUnit, video_duration_minutes: parseInt(e.target.value) })} className="bg-white border-slate-300 text-slate-900" />
            </div>
          </div>
          <div>
            <Label className="text-slate-600 text-xs mb-1">رفع فيديو</Label>
            <div className="flex items-center gap-3">
              <input type="file" accept="video/*" onChange={e => e.target.files[0] && handleUploadVideo(e.target.files[0])} className="text-slate-500 text-xs file:rounded-lg file:border-0 file:bg-[#0a1f56]/5 file:text-[#0a1f56] file:px-3 file:py-1.5 file:mr-3 file:cursor-pointer" />
              {uploading && <span className="text-slate-400 text-xs">جاري الرفع...</span>}
            </div>
            {newUnit.video_url && <p className="text-emerald-600 text-xs mt-1">✓ تم رفع الفيديو</p>}
          </div>
          <div>
            <Label className="text-slate-600 text-xs mb-1">أو أدخل رابط الفيديو</Label>
            <Input value={newUnit.video_url} onChange={e => setNewUnit({ ...newUnit, video_url: e.target.value })} className="bg-white border-slate-300 text-slate-900" placeholder="https://..." />
          </div>
          <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white" onClick={addUnit}>
            <Save className="w-4 h-4 ml-1" /> حفظ الوحدة
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-slate-200 border-t-[#0a1f56] rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {units.map((unit, idx) => (
            <div key={unit.id} className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 flex-wrap bg-white">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700 text-sm font-bold shrink-0">{idx + 1}</div>
                <div>
                  <h4 className="text-slate-900 text-sm font-medium">{unit.title}</h4>
                  <p className="text-slate-500 text-xs">{unit.video_url ? "✓ يوجد فيديو" : "✗ لا يوجد فيديو"} {unit.video_duration_minutes ? `· ${unit.video_duration_minutes} دقيقة` : ""}</p>
                </div>
              </div>
              <Button size="icon" variant="ghost" className="text-slate-400 hover:text-red-600 hover:bg-red-50" onClick={() => deleteUnit(unit.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {units.length === 0 && <p className="text-slate-400 text-sm text-center py-8">لا توجد وحدات بعد. اضغط "إضافة وحدة" للبدء.</p>}
        </div>
      )}
    </div>
  );
}
