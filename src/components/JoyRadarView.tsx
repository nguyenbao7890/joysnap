import React, { useEffect, useState } from 'react';
import {
  Radar,
  House,
  GraduationCap,
  Trees,
  ArrowLeft,
  Camera,
  Gift,
  Sparkles,
  Lightbulb,
  Volume2,
  HelpCircle,
} from 'lucide-react';
import {
  EXPEDITION_CHALLENGES,
  LOCATION_LABELS,
  Language,
  RADAR_TARGETS,
  RadarTarget,
} from '../data/gameData';
import { AnhJoyMascot } from './AnhJoyMascot';
import { CameraViewfinder } from './CameraViewfinder';

interface JoyRadarViewProps {
  lang: Language;
  equippedId: string | null;
  foundRadarIds: Record<'home' | 'school' | 'park', string[]>;
  materialsCollected: string[];
  expeditionDoneCount: number;
  onFoundTarget: (
    loc: 'home' | 'school' | 'park',
    target: RadarTarget,
    photoUrl: string
  ) => void;
  onFreeSnap: (loc: 'home' | 'school' | 'park', photoUrl: string) => void;
  onExpeditionSnap: (challengeIndex: number, photoUrl: string) => void;
  onOpenMysteryBox: () => void;
  onSpeak: (text: string) => void;
  onTickle: () => void;
  onShutter: () => void;
}

export const JoyRadarView: React.FC<JoyRadarViewProps> = ({
  lang,
  equippedId,
  foundRadarIds,
  materialsCollected,
  expeditionDoneCount,
  onFoundTarget,
  onFreeSnap,
  onExpeditionSnap,
  onOpenMysteryBox,
  onSpeak,
  onTickle,
  onShutter,
}) => {
  const [selectedLoc, setSelectedLoc] = useState<'home' | 'school' | 'park' | null>(null);
  const [subMode, setSubMode] = useState<'board' | 'silhouette' | 'free' | 'expedition'>('board');
  const [activeTarget, setActiveTarget] = useState<RadarTarget | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  useEffect(() => {
    if (subMode !== 'expedition') return;
    setSecondsLeft(15 * 60);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [subMode]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!selectedLoc) {
    const cards: Array<{
      id: 'home' | 'school' | 'park';
      bg: string;
      border: string;
      icon: React.ReactNode;
      desc_vi: string;
      desc_en: string;
    }> = [
      {
        id: 'home',
        bg: 'bg-[#FFF9EA]',
        border: 'border-amber-300 hover:border-amber-400',
        icon: <House className="size-8 text-amber-950" strokeWidth={2.2} />,
        desc_vi: 'Em thử xem mình nhận ra những đồ vật quen thuộc nào ở nhà nhé.',
        desc_en: 'See how many everyday things around your home you can spot!',
      },
      {
        id: 'school',
        bg: 'bg-[#EFF8FF]',
        border: 'border-sky-300 hover:border-sky-400',
        icon: <GraduationCap className="size-8 text-sky-950" strokeWidth={2.2} />,
        desc_vi: 'Em hãy nhìn quanh lớp để tìm những đồ vật em dùng ở trường nhé.',
        desc_en: 'Look around your classroom for things you use at school!',
      },
      {
        id: 'park',
        bg: 'bg-[#EEFCF5]',
        border: 'border-emerald-300 hover:border-emerald-400',
        icon: <Trees className="size-8 text-emerald-950" strokeWidth={2.2} />,
        desc_vi: 'Em thử xem mình tìm thấy những món đồ nhỏ nào ngoài trời nhé.',
        desc_en: 'Discover fun outdoor treasures in nature and at the park!',
      },
    ];

    return (
      <section className="mx-auto max-w-5xl pt-3 sm:pt-8" aria-labelledby="radar-title">
        <div className="mb-6 max-w-xl sm:mb-9">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-extrabold text-teal-900">
            <Radar className="size-4" />
            <span>JoyRadar</span>
          </span>
          <h1
            id="radar-title"
            className="text-3xl leading-tight font-black tracking-tight text-slate-950 sm:text-5xl"
          >
            {lang === 'vi' ? 'Em muốn săn đồ vật ở đâu?' : 'Where do you want to hunt for objects?'}
          </h1>
          <p className="mt-3 text-base font-semibold text-slate-700 sm:text-lg">
            {lang === 'vi'
              ? 'Em hãy chọn một nơi để khám phá cùng Anh Joy. Khi tìm thấy đồ vật thật, em chụp ảnh để sưu tập thẻ nhé.'
              : 'Pick a place to explore with Joy. When you find the real object, snap a photo to collect its card!'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((c) => {
            const count = foundRadarIds[c.id].length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedLoc(c.id);
                  setSubMode('board');
                }}
                className={`flex cursor-pointer flex-col items-start justify-between gap-4 rounded-3xl border-2 p-6 text-left transition toybox-card-shadow ${c.bg} ${c.border}`}
              >
                <div className="space-y-3">
                  <div>{c.icon}</div>
                  <h2 className="text-2xl font-black text-slate-950">
                    {LOCATION_LABELS[c.id][lang]}
                  </h2>
                  <p className="text-sm leading-relaxed font-semibold text-slate-700">
                    {lang === 'vi' ? c.desc_vi : c.desc_en}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-800 shadow-2xs">
                  {lang === 'vi' ? `Đã tìm ${count}/10 món` : `Found ${count}/10 items`}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // Sub-views: Silhouette Hunt, Free Snap, Expedition
  if (subMode === 'silhouette' && activeTarget) {
    const clueText = lang === 'vi' ? activeTarget.clue_vi : activeTarget.clue_en;
    return (
      <section className="mx-auto grid max-w-5xl gap-4">
        <div>
          <button
            type="button"
            onClick={() => {
              setSubMode('board');
              setShowHint(false);
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50 active:translate-y-[2px] active:shadow-[0_2px_0_#CBD5E1]"
          >
            <ArrowLeft className="size-4" />
            <span>{lang === 'vi' ? 'Quay lại Radar' : 'Back to Radar'}</span>
          </button>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="rounded-[28px] border-2 border-sky-300 bg-gradient-to-b from-[#ECFAFF] via-[#F5FCFF] to-[#E6F6FE] p-5 sm:p-6 toybox-card-sky-shadow space-y-4">
            <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
              {lang === 'vi' ? 'Săn đồ vật theo bóng' : 'Silhouette Object Hunt'}
            </h1>

            <div className="flex items-center justify-around gap-4 py-1">
              <AnhJoyMascot
                mood="happy"
                equippedId={equippedId}
                className="h-36 w-36 sm:h-40 sm:w-40"
                showControls={true}
                onTickle={onTickle}
              />
              <div className="grid size-28 place-items-center rounded-2xl border-2 border-teal-200 bg-white p-3 shadow-xs sm:size-32">
                <img
                  src={activeTarget.objectImg}
                  alt=""
                  className={`size-20 object-contain brightness-0 ${
                    activeTarget.difficulty === 'hard' ? 'blur-[4px]' : ''
                  }`}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-white p-4">
              <p className="text-base font-extrabold text-slate-900">{activeTarget.clue_vi}</p>
              <p className="mt-1 text-sm font-medium text-slate-600">{activeTarget.clue_en}</p>
              {showHint && (
                <p className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 border border-amber-200">
                  💡 {lang === 'vi' ? activeTarget.hint_vi : activeTarget.hint_en}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-amber-500 bg-yellow-400 px-3.5 py-2 text-xs font-extrabold text-slate-900 shadow-[0_4px_0_#CA8A04] hover:bg-yellow-300 active:translate-y-[2px]"
              >
                <Lightbulb className="size-4" />
                <span>{lang === 'vi' ? 'Gợi ý' : 'Hint'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSpeak(clueText)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50 active:translate-y-[2px]"
              >
                <Volume2 className="size-4" />
                <span>{lang === 'vi' ? 'Nghe lại' : 'Replay'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSkippedIds((prev) => [...prev, activeTarget.id]);
                  setSubMode('board');
                  setShowHint(false);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50 active:translate-y-[2px]"
              >
                <span>{lang === 'vi' ? 'Không có vật này' : "Don't have this"}</span>
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border-2 border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Em hãy giữ máy ảnh thật yên để chụp được ảnh rõ nét nhé.
              </p>
              <p className="text-xs font-medium text-slate-500">
                Keep the camera steady so your photo is clear.
              </p>
            </div>
            <CameraViewfinder
              lang={lang}
              sampleImage={activeTarget.objectImg}
              sampleLabel={lang === 'vi' ? activeTarget.name_vi : activeTarget.name_en}
              onShutterSound={onShutter}
              onPhotoConfirmed={(photoUrl) => {
                onFoundTarget(selectedLoc, activeTarget, photoUrl);
                setCelebrationMsg(
                  lang === 'vi'
                    ? `Tuyệt quá! Em đã tìm thấy ${activeTarget.name_vi} (${activeTarget.material_vi})! +15 Xu Mặt Trời`
                    : `Awesome! You found ${activeTarget.name_en} (${activeTarget.material_en})! +15 Sun Coins`
                );
                setSubMode('board');
                setShowHint(false);
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  if (subMode === 'free') {
    return (
      <section className="mx-auto grid max-w-5xl gap-4">
        <div>
          <button
            type="button"
            onClick={() => setSubMode('board')}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" />
            <span>{lang === 'vi' ? 'Quay lại Radar' : 'Back to Radar'}</span>
          </button>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="rounded-[28px] border-2 border-sky-300 bg-gradient-to-b from-[#ECFAFF] via-[#F5FCFF] to-[#E6F6FE] p-5 sm:p-6 toybox-card-sky-shadow space-y-4">
            <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
              {lang === 'vi' ? 'Chụp tự do' : 'Free Snap'}
            </h1>
            <div className="flex justify-center">
              <AnhJoyMascot
                mood="happy"
                equippedId={equippedId}
                className="h-40 w-40"
                onTickle={onTickle}
              />
            </div>
            <div className="rounded-2xl border border-sky-200 bg-white p-4">
              <p className="text-base font-extrabold text-slate-900">
                Em thấy món đồ nào thú vị quanh mình? Chụp ảnh khoe Anh Joy ngay nhé!
              </p>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Spot something cool nearby? Snap a photo to show Joy!
              </p>
            </div>
          </div>

          <div className="rounded-[28px] border-2 border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Em hãy giữ máy ảnh thật yên để chụp được ảnh rõ nét nhé.
              </p>
              <p className="text-xs font-medium text-slate-500">
                Keep the camera steady so your photo is clear.
              </p>
            </div>
            <CameraViewfinder
              lang={lang}
              sampleImage="/objects/plant_pot.webp"
              onShutterSound={onShutter}
              onPhotoConfirmed={(photoUrl) => {
                onFreeSnap(selectedLoc, photoUrl);
                setCelebrationMsg(
                  lang === 'vi'
                    ? 'Đã lưu ảnh Chụp tự do vào JoyDex! +10 Xu Mặt Trời'
                    : 'Saved Free Snap photo to JoyDex! +10 Sun Coins'
                );
                setSubMode('board');
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  if (subMode === 'expedition') {
    const chIdx = Math.min(expeditionDoneCount, EXPEDITION_CHALLENGES.length - 1);
    const challenge = EXPEDITION_CHALLENGES[chIdx];
    return (
      <section className="mx-auto grid max-w-5xl gap-4">
        <div>
          <button
            type="button"
            onClick={() => {
              setSubMode('board');
              setShowHint(false);
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" />
            <span>{lang === 'vi' ? 'Quay lại Radar' : 'Back to Radar'}</span>
          </button>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="rounded-[28px] border-2 border-sky-300 bg-gradient-to-b from-[#ECFAFF] via-[#F5FCFF] to-[#E6F6FE] p-5 sm:p-6 toybox-card-sky-shadow space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
                {lang === 'vi' ? 'Thử thách thám hiểm' : 'Expedition Challenge'}
              </h1>
              <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-black text-violet-950">
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <div className="flex justify-center">
              <AnhJoyMascot
                mood="happy"
                equippedId={equippedId}
                className="h-40 w-40"
                onTickle={onTickle}
              />
            </div>

            <div className="rounded-2xl border border-sky-200 bg-white p-4">
              <p className="text-base font-extrabold text-slate-900">{challenge.vi}</p>
              <p className="mt-1 text-sm font-medium text-slate-600">{challenge.en}</p>
              {showHint && (
                <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
                  💡 {lang === 'vi' ? challenge.hint_vi : challenge.hint_en}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-amber-500 bg-yellow-400 px-3.5 py-2 text-xs font-extrabold text-slate-900 shadow-[0_4px_0_#CA8A04] hover:bg-yellow-300"
              >
                <Lightbulb className="size-4" />
                <span>{lang === 'vi' ? 'Gợi ý' : 'Hint'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSpeak(lang === 'vi' ? challenge.vi : challenge.en)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50"
              >
                <Volume2 className="size-4" />
                <span>{lang === 'vi' ? 'Nghe lại' : 'Replay'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border-2 border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Em hãy giữ máy ảnh thật yên để chụp được ảnh rõ nét nhé.
              </p>
              <p className="text-xs font-medium text-slate-500">
                Keep the camera steady so your photo is clear.
              </p>
            </div>
            <CameraViewfinder
              lang={lang}
              sampleImage="/objects/crayons.webp"
              onShutterSound={onShutter}
              onPhotoConfirmed={(photoUrl) => {
                onExpeditionSnap(chIdx, photoUrl);
                setCelebrationMsg(
                  lang === 'vi'
                    ? 'Hoàn thành 1 Thử thách Thám Hiểm! +20 Xu Mặt Trời'
                    : 'Completed 1 Expedition Challenge! +20 Sun Coins'
                );
                setSubMode('board');
                setShowHint(false);
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  // Radar Board view
  const targets = RADAR_TARGETS[selectedLoc];
  const foundList = foundRadarIds[selectedLoc];
  const mysteryReady = materialsCollected.length >= 3;

  return (
    <section className="mx-auto grid max-w-5xl gap-4" aria-labelledby="radar-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedLoc(null);
            setCelebrationMsg(null);
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50 active:translate-y-[2px] active:shadow-[0_2px_0_#CBD5E1]"
        >
          <ArrowLeft className="size-4" />
          <span>{lang === 'vi' ? 'Chọn địa điểm' : 'Choose location'}</span>
        </button>

        {celebrationMsg && (
          <span className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-emerald-900">
            ✨ {celebrationMsg}
          </span>
        )}
      </div>

      {/* Dark Teal Radar Board */}
      <div className="radar-board relative isolate overflow-hidden rounded-[28px] border-2 border-teal-800 p-5 text-white shadow-lg sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="max-w-xl space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-200 sm:text-sm">
              <Radar className="size-4" />
              <span>JoyRadar · {LOCATION_LABELS[selectedLoc][lang]}</span>
            </p>
            <h1 id="radar-title" className="text-2xl font-black tracking-tight text-white sm:text-4xl">
              {lang === 'vi' ? 'Em muốn chọn bóng nào?' : 'Which shadow will you pick?'}
            </h1>
            <p className="text-xs font-semibold text-teal-100/90 sm:text-sm">
              {lang === 'vi'
                ? 'Em hãy chạm vào một cái bóng để nghe manh mối. Sau đó, em tìm đồ vật và chụp ảnh nhé.'
                : 'Tap a shadow to hear a clue. Then find the real object and snap a photo!'}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <progress
                className="radar-progress h-2.5 w-48 sm:w-56"
                value={foundList.length}
                max={10}
              />
              <span className="text-xs font-black text-teal-100">{foundList.length}/10</span>
            </div>
          </div>

          <div className="hidden shrink-0 sm:block">
            <AnhJoyMascot
              mood="happy"
              equippedId={equippedId}
              className="h-32 w-32"
              showControls={false}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {targets.map((target) => {
            const isFound = foundList.includes(target.id);
            const isSkipped = skippedIds.includes(target.id);
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => {
                  setActiveTarget(target);
                  setSubMode('silhouette');
                  onSpeak(lang === 'vi' ? target.clue_vi : target.clue_en);
                }}
                className={`radar-slot group relative flex min-h-36 cursor-pointer flex-col items-center justify-between rounded-2xl border-[3px] p-3.5 text-slate-900 transition hover:-translate-y-0.5 ${
                  isFound
                    ? 'border-yellow-300 bg-amber-50'
                    : 'border-teal-300/80 bg-[#F2FFFD] hover:border-yellow-300'
                } ${isSkipped ? 'opacity-65' : ''}`}
              >
                <div className="relative grid h-24 w-full place-items-center">
                  <img
                    src={target.objectImg}
                    alt=""
                    className={`size-20 object-contain transition ${
                      isFound
                        ? 'radar-reveal'
                        : target.difficulty === 'hard'
                          ? 'brightness-0 blur-[5px]'
                          : 'brightness-0'
                    }`}
                  />
                  {!isFound && target.difficulty === 'hard' && (
                    <span className="absolute right-3 bottom-1 grid size-6 place-items-center rounded-full border-2 border-white bg-teal-800 text-white shadow-xs">
                      <HelpCircle className="size-3.5" />
                    </span>
                  )}
                </div>
                <span className="text-xs font-extrabold text-slate-800">
                  {isFound
                    ? lang === 'vi'
                      ? target.name_vi
                      : target.name_en
                    : target.difficulty === 'easy'
                      ? lang === 'vi'
                        ? 'Dễ'
                        : 'Easy'
                      : lang === 'vi'
                        ? 'Khó'
                        : 'Hard'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-width Yellow Chụp tự do Button */}
      <button
        type="button"
        onClick={() => setSubMode('free')}
        className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-500 bg-yellow-400 px-5 py-3 text-base font-extrabold text-slate-950 shadow-[0_5px_0_#CA8A04] transition hover:bg-yellow-300 active:translate-y-[3px] active:shadow-[0_2px_0_#CA8A04]"
      >
        <Camera className="size-5" />
        <span>{lang === 'vi' ? 'Chụp tự do' : 'Free Snap'}</span>
      </button>

      {/* Bottom 2 cards: Hộp Bí Ẩn Chất Liệu & Chuyến Thám Hiểm */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3.5">
          <h2 className="flex items-center gap-2 text-lg font-black text-slate-950">
            <Gift className="size-5 text-orange-600" />
            <span>{lang === 'vi' ? 'Hộp Bí Ẩn Chất Liệu' : 'Material Mystery Box'}</span>
          </h2>
          <p className="text-xs leading-relaxed font-semibold text-slate-700 sm:text-sm">
            {lang === 'vi'
              ? 'Em hãy chụp ảnh những món đồ làm từ ba chất liệu khác nhau để mở hộp quà nhé.'
              : 'Snap photos of items made from three different materials to unlock a mystery gift!'}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((slotIdx) => {
              const mat = materialsCollected[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`grid min-h-10 place-items-center rounded-xl border px-2 text-center text-xs font-bold ${
                    mat
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-dashed border-slate-300 bg-slate-50/50 text-slate-500'
                  }`}
                >
                  {mat || slotIdx + 1}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!mysteryReady}
            onClick={() => {
              onOpenMysteryBox();
              setCelebrationMsg(
                lang === 'vi'
                  ? 'Chúc mừng! Em đã mở Hộp Bí Ẩn và nhận trang phục mới trong Tủ đồ!'
                  : 'Hooray! You opened the Mystery Box and unlocked a new outfit in the Wardrobe!'
              );
            }}
            className={`inline-flex min-h-10 items-center rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition ${
              mysteryReady
                ? 'radar-box-ready cursor-pointer border-amber-500 bg-amber-300 text-amber-950 shadow-[0_3px_0_#D97706] hover:bg-amber-400'
                : 'cursor-not-allowed border-amber-300 bg-amber-200/80 text-amber-900/70 shadow-[0_3px_0_#E2C58A]'
            }`}
          >
            {lang === 'vi'
              ? `Mở Hộp Bí Ẩn · ${Math.min(materialsCollected.length, 3)}/3`
              : `Open Mystery Box · ${Math.min(materialsCollected.length, 3)}/3`}
          </button>
        </div>

        <div className="rounded-3xl border border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow space-y-3.5">
          <h2 className="flex items-center gap-2 text-lg font-black text-slate-950">
            <Sparkles className="size-5 text-violet-600" />
            <span>{lang === 'vi' ? 'Chuyến Thám Hiểm' : 'Photo Expedition'}</span>
          </h2>
          <p className="text-xs leading-relaxed font-semibold text-slate-700 sm:text-sm">
            {lang === 'vi'
              ? 'Em có mười lăm phút để hoàn thành ba thử thách chụp ảnh.'
              : 'You have fifteen minutes to complete three fun photo challenges.'}
          </p>
          <p className="text-xs font-black text-violet-800 sm:text-sm">
            {lang === 'vi'
              ? `${Math.min(expeditionDoneCount, 3)}/3 thử thách`
              : `${Math.min(expeditionDoneCount, 3)}/3 challenges`}
          </p>
          <button
            type="button"
            onClick={() => setSubMode('expedition')}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border-2 border-amber-200 bg-[#FFF8EA] px-4 py-2 text-xs font-extrabold text-slate-900 shadow-[0_3px_0_#E2D2B5] hover:bg-amber-100/70 active:translate-y-[2px]"
          >
            {lang === 'vi' ? 'Bắt đầu thám hiểm' : 'Start expedition'}
          </button>
        </div>
      </div>
    </section>
  );
};
