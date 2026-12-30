import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Save } from "lucide-react";

export default function AdminFlashcardManager({ courses, selectedCourseId, setSelectedCourseId }) {
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newCard, setNewCard] = useState({ front_text: "", back_text: "" });

  const loadCards = useCallback(async () => {
    if (!selectedCourseId) return;
    setLoading(true);
    try {
      const data = await base44.entities.FlashCard.filter({ course_id: selectedCourseId }, "order", 200);
      setFlashcards(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [selectedCourseId]);

  useEffect(() => { loadCards(); }, [loadCards]);

  async function addCard() {
    if (!newCard.front_text || !newCard.back_text) return;
    try {
      await base44.entities.FlashCard.create({ ...newCard, course_id: selectedCourseId, order: flashcards.length + 1 });
      setNewCard({ front_text: "", back_text: "" });
      setAdding(false);
      loadCards();
    } catch (e) { console.error(e); }
  }

  async function deleteCard(id) {
    try { await base44.entities.FlashCard.delete(id); loadCards(); } catch (e) { console.error(e); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0 max-w-full">
          <select className="rounded-lg bg-white border border-slate-300 text-slate-900 px-3 py-2 text-sm max-w-full" value={selectedCourseId || ""} onChange={e => setSelectedCourseId(e.target.value)}>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <span className="text-slate-500 text-sm">{flashcards.length} فلاش كارد</span>
        </div>
        <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white" onClick={() => setAdding(!adding)}>
          <Plus className="w-4 h-4 ml-1" /> إضافة فلاش كارد
        </Button>
      </div>

      {adding && (
        <div className="rounded-xl border border-slate-200 p-5 space-y-3 bg-slate-50/60">
          <div>
            <Label className="text-slate-600 text-xs mb-1">الوجه الأمامي (السؤال)</Label>
            <Textarea value={newCard.front_text} onChange={e => setNewCard({ ...newCard, front_text: e.target.value })} className="bg-white border-slate-300 text-slate-900" rows={2} placeholder="مثال: ما هو تعريف إدارة الأداء؟" />
          </div>
          <div>
            <Label className="text-slate-600 text-xs mb-1">الوجه الخلفي (الإجابة)</Label>
            <Textarea value={newCard.back_text} onChange={e => setNewCard({ ...newCard, back_text: e.target.value })} className="bg-white border-slate-300 text-slate-900" rows={3} placeholder="الإجابة التفصيلية" />
          </div>
          <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white" onClick={addCard}>
            <Save className="w-4 h-4 ml-1" /> حفظ
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-slate-200 border-t-[#0a1f56] rounded-full animate-spin" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {flashcards.map((card, i) => (
            <div key={card.id} className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="flex items-start justify-between mb-2">
                <span className="text-slate-400 text-xs">#{i + 1}</span>
                <Button size="icon" variant="ghost" className="text-slate-400 hover:text-red-600 hover:bg-red-50 h-6 w-6" onClick={() => deleteCard(card.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <p className="text-slate-900 text-sm font-medium mb-2">{card.front_text}</p>
              <p className="text-slate-500 text-xs leading-relaxed">{card.back_text}</p>
            </div>
          ))}
          {flashcards.length === 0 && <p className="text-slate-400 text-sm text-center py-8 col-span-2">لا توجد فلاش كاردز بعد.</p>}
        </div>
      )}
    </div>
  );
}
