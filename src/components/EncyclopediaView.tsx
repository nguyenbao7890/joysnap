import React, { useState } from 'react';
import { ArrowLeft, BookOpen, History, Heart } from 'lucide-react';
import { Language } from '../data/gameData';
import { CameraViewfinder } from './CameraViewfinder';

export interface EncyclopediaEntry {
  id: string;
  photoUrl: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  favorite: boolean;
}

interface EncyclopediaViewProps {
  lang: Language;
  entries: EncyclopediaEntry[];
  onBack: () => void;
  onSnapNew: (photoUrl: string) => void;
  onToggleFavorite: (id: string) => void;
  onShutter: () => void;
}

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({
  lang,
  entries,
  onBack,
  onSnapNew,
  onToggleFavorite,
  onShutter,
}) => {
  const [tab, setTab] = useState<'recent' | 'fav'>('recent');

  const visibleEntries = tab === 'fav' ? entries.filter((e) => e.favorite) : entries;

  return (
    <section
      aria-labelledby="explorer-heading"
      data-testid="explorer-screen"
      className="mx-auto grid w-full max-w-3xl min-w-0 gap-4"
    >
      <header className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold tracking-tight text-slate-800 shadow-[0_4px_0_#CBD5E1] transition-all duration-100 select-none hover:bg-slate-50 active:translate-y-[2px] active:shadow-[0_2px_0_#CBD5E1]"
        >
          <ArrowLeft className="size-4" />
          <span>{lang === 'vi' ? 'Quay lại' : 'Back'}</span>
        </button>

        <h1
          id="explorer-heading"
          className="flex items-center gap-2 text-2xl font-black text-emerald-950"
        >
          <BookOpen className="size-6" />
          <span>{lang === 'vi' ? 'Bách khoa' : 'Encyclopedia'}</span>
        </h1>
      </header>

      <div className="grid gap-3 rounded-[28px] border-2 border-sky-300 bg-gradient-to-b from-[#ECFAFF] via-[#F5FCFF] to-[#E6F6FE] p-5 sm:p-6 toybox-card-sky-shadow">
        <p className="font-bold text-slate-800">
          {lang === 'vi'
            ? 'Chụp hoặc chọn ảnh món đồ em muốn tìm hiểu nhé!'
            : 'Snap or choose a photo of an item you want to learn about!'}
        </p>
        <CameraViewfinder
          lang={lang}
          compact
          sampleImage="/objects/magnifying_glass.webp"
          sampleLabel={lang === 'vi' ? 'Kính lúp' : 'Magnifying glass'}
          onShutterSound={onShutter}
          onPhotoConfirmed={onSnapNew}
        />
      </div>

      <div className="rounded-[28px] border-2 border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab('recent')}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              tab === 'recent'
                ? 'border-green-600 bg-green-500 text-white shadow-[0_4px_0_#15803D]'
                : 'border-slate-200 bg-white text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50'
            }`}
          >
            <History className="size-4" />
            <span>{lang === 'vi' ? 'Gần đây' : 'Recent'}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('fav')}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              tab === 'fav'
                ? 'border-green-600 bg-green-500 text-white shadow-[0_4px_0_#15803D]'
                : 'border-slate-200 bg-white text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50'
            }`}
          >
            <Heart className="size-4" />
            <span>{lang === 'vi' ? 'Yêu thích' : 'Favorites'}</span>
          </button>
        </div>

        {visibleEntries.length === 0 ? (
          <p className="text-sm font-semibold text-slate-700">
            {tab === 'recent'
              ? lang === 'vi'
                ? 'Các thẻ em đã xem sẽ hiện ở đây.'
                : 'Cards you explore will show up here.'
              : lang === 'vi'
                ? 'Em chưa đánh dấu yêu thích thẻ nào.'
                : 'You have not favorited any cards yet.'}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {visibleEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-amber-50/40 p-3.5"
              >
                <img
                  src={entry.photoUrl}
                  alt=""
                  className="size-18 shrink-0 rounded-xl border border-amber-200 bg-white object-contain p-1.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-slate-950">
                        {lang === 'vi' ? entry.title_vi : entry.title_en}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {lang === 'vi' ? entry.title_en : entry.title_vi}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(entry.id)}
                      aria-label={lang === 'vi' ? 'Yêu thích' : 'Favorite'}
                      className="cursor-pointer rounded-full p-1 text-rose-500 hover:bg-rose-50"
                    >
                      <Heart className={`size-4 ${entry.favorite ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed font-semibold text-slate-700">
                    {lang === 'vi' ? entry.summary_vi : entry.summary_en}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
