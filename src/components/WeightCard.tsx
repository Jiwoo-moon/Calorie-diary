'use client';

import React, { useState } from 'react';
import { Scale, Check, Trash2, TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface WeightCardProps {
  selectedDate: string;
  todayStr: string;
  weight: number | null;
  previousWeight: { date: string; weight: number } | null;
  isLoading?: boolean;
  onSaveWeight: (weight: number | null) => Promise<boolean>;
}

export function WeightCard({
  selectedDate,
  todayStr,
  weight,
  previousWeight,
  isLoading = false,
  onSaveWeight,
}: WeightCardProps) {
  const syncKey = `${selectedDate}:${weight ?? ''}`;
  const [prevSyncKey, setPrevSyncKey] = useState<string>(syncKey);
  const [inputVal, setInputVal] = useState<string>(weight !== null ? String(weight) : '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    setInputVal(weight !== null ? String(weight) : '');
    setErrorMsg(null);
    setJustSaved(false);
  }

  const isToday = Boolean(todayStr && selectedDate === todayStr);

  const parsedInput = inputVal.trim() === '' ? null : Number(inputVal);
  const isValidNumber =
    parsedInput !== null && !isNaN(parsedInput) && parsedInput > 0 && parsedInput <= 500;
  const roundedInput = isValidNumber ? Math.round(parsedInput * 10) / 10 : null;
  const isDirty = roundedInput !== null && roundedInput !== weight;

  const handleSave = async () => {
    if (inputVal.trim() === '') {
      setErrorMsg('몸무게(kg)를 입력해 주세요.');
      return;
    }
    if (!isValidNumber || roundedInput === null) {
      setErrorMsg('1 ~ 500 kg 사이의 올바른 숫자를 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const ok = await onSaveWeight(roundedInput);
      if (ok) {
        setInputVal(String(roundedInput));
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 2000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    setErrorMsg(null);
    setIsSaving(true);
    try {
      const ok = await onSaveWeight(null);
      if (ok) {
        setInputVal('');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleBlur = () => {
    // 입력창에 유효한 새 숫자가 있고 변경되었다면 포커스가 빠질 때도 자동 저장
    if (isDirty && !isSaving) {
      void handleSave();
    }
  };

  // 이전 기록 대비 변화 계산
  const delta =
    weight !== null && previousWeight !== null
      ? Math.round((weight - previousWeight.weight) * 10) / 10
      : null;

  const formatShortDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${Number(parts[1])}/${Number(parts[2])}`;
    }
    return dateStr;
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs px-5 py-4 sm:px-6 sm:py-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* 좌측: 제목 및 이전 기록 비교 */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {isToday ? '오늘의 몸무게' : '선택일 몸무게'}
              </h3>
              {weight !== null && (
                <span className="text-xs font-extrabold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                  {weight.toFixed(1)} kg
                </span>
              )}
              {justSaved && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  저장됨
                </span>
              )}
            </div>

            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
              {isLoading ? (
                <span className="text-slate-400">몸무게 불러오는 중...</span>
              ) : delta !== null && previousWeight ? (
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    delta < 0
                      ? 'text-emerald-600'
                      : delta > 0
                      ? 'text-rose-500'
                      : 'text-slate-500'
                  }`}
                >
                  {delta < 0 ? (
                    <TrendingDown className="w-3.5 h-3.5" />
                  ) : delta > 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <Minus className="w-3.5 h-3.5" />
                  )}
                  이전({formatShortDate(previousWeight.date)}, {previousWeight.weight.toFixed(1)}kg) 대비{' '}
                  {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} kg
                </span>
              ) : previousWeight ? (
                <button
                  type="button"
                  onClick={() => setInputVal(String(previousWeight.weight))}
                  className="text-slate-500 hover:text-sky-600 underline decoration-dotted underline-offset-2 cursor-pointer transition text-left"
                  title="클릭하면 이전 몸무게가 입력창에 채워집니다"
                >
                  이전 기록 ({formatShortDate(previousWeight.date)}): {previousWeight.weight.toFixed(1)} kg 불러오기
                </button>
              ) : (
                <span>매일 몸무게(kg)를 입력하고 변화를 함께 기록해 보세요.</span>
              )}
            </div>
          </div>
        </div>

        {/* 우측: 몸무게 입력 칸 & 저장/삭제 버튼 */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <div className="relative inline-flex items-center">
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="1"
              max="500"
              placeholder="예: 65.0"
              value={inputVal}
              disabled={isLoading || isSaving}
              onChange={(e) => {
                setInputVal(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onBlur={handleBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSave();
                }
              }}
              aria-label="몸무게 (kg)"
              className="w-28 px-3 py-2 pr-9 rounded-xl border-2 border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 text-sm font-extrabold text-slate-900 text-right bg-slate-50/60 focus:bg-white focus:outline-none transition"
            />
            <span className="absolute right-3 text-xs font-bold text-slate-400 pointer-events-none">
              kg
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isLoading || isSaving || (!isDirty && inputVal.trim() !== '' && weight !== null)}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            {isSaving ? '저장 중...' : '저장'}
          </button>

          {weight !== null && (
            <button
              type="button"
              onClick={() => void handleClear()}
              disabled={isLoading || isSaving}
              title="몸무게 기록 삭제"
              aria-label="몸무게 기록 삭제"
              className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs font-semibold text-rose-600 text-right">{errorMsg}</p>
      )}
    </div>
  );
}
