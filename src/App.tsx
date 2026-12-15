import React, { useMemo, useState } from 'react';
import {
  Sprout,
  Sun,
  BookOpen,
  Shirt,
  Settings,
  House,
  School,
  Lock,
  Radar,
  Star,
  Camera,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Crown,
  Search,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  CARD_PASTEL_BGS,
  CATALOG,
  EASY_PROMPT_VI,
  EASY_STEPS,
  EasyItem,
  HARD_STEPS,
  HardDiscovery,
  LOCATION_LABELS,
  Language,
  ROOM_LABELS,
  RadarTarget,
  WARDROBE_ITEMS,
} from './data/gameData';
import { playSfx, speakJoy } from './utils/sound';
import { AnhJoyMascot } from './components/AnhJoyMascot';
import { CameraViewfinder } from './components/CameraViewfinder';
import {
  ExitConfirmModal,
  JoyDexEntry,
  JoyDexModal,
  SettingsModal,
  WardrobeModal,
} from './components/Modals';
import { JoyRadarView } from './components/JoyRadarView';
import { EncyclopediaEntry, EncyclopediaView } from './components/EncyclopediaView';

type TopView = 'rooms' | 'radar' | 'encyclopedia';
type DifficultyMode = 'easy' | 'hard';

export function App() {
  const [lang, setLang] = useState<Language>('vi');
  const [topView, setTopView] = useState<TopView>('rooms');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('easy');
  const [locationId, setLocationId] = useState<'home' | 'school'>('home');
  const [roomId, setRoomId] = useState<string>('study_room');

  // Preview & Active Gameplay state
  const [selectedEasyId, setSelectedEasyId] = useState<string | null>(null);
  const [selectedHardId, setSelectedHardId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState(0); // 0-indexed
  const [playCompleted, setPlayCompleted] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  // Player progression state
  const [starsByItem, setStarsByItem] = useState<Record<string, number>>({});
  const [completedEasyIds, setCompletedEasyIds] = useState<string[]>([]);
  const [completedHardIds, setCompletedHardIds] = useState<string[]>([]);
  const [coins, setCoins] = useState<number>(0);
  const [joydex, setJoydex] = useState<JoyDexEntry[]>([]);
  const [encyclopediaEntries, setEncyclopediaEntries] = useState<EncyclopediaEntry[]>([]);

  // JoyRadar progression
  const [foundRadarIds, setFoundRadarIds] = useState<Record<'home' | 'school' | 'park', string[]>>({
    home: [],
    school: [],
    park: [],
  });
  const [materialsCollected, setMaterialsCollected] = useState<string[]>([]);
  const [expeditionDoneCount, setExpeditionDoneCount] = useState<number>(0);

  // Wardrobe & Settings state
  const [ownedOutfits, setOwnedOutfits] = useState<string[]>([]);
  const [equippedOutfit, setEquippedOutfit] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Modals
  const [joydexOpen, setJoydexOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const totalStars = useMemo(
    () => Object.values(starsByItem).reduce((acc, v) => acc + v, 0),
    [starsByItem]
  );

  const currentLocation = useMemo(
    () => CATALOG.locations.find((l) => l.id === locationId) || CATALOG.locations[0],
    [locationId]
  );

  const currentRoom = useMemo(
    () =>
      currentLocation.rooms.find((r) => r.id === roomId) ||
      currentLocation.rooms[0],
    [currentLocation, roomId]
  );

  const selectedEasyItem: EasyItem | null = useMemo(() => {
    if (!selectedEasyId) return null;
    return currentRoom.items.find((i) => i.id === selectedEasyId) || null;
  }, [currentRoom, selectedEasyId]);

  const selectedHardDiscovery: HardDiscovery | null = useMemo(() => {
    if (!selectedHardId) return null;
    return currentRoom.discoveries.find((d) => d.id === selectedHardId) || null;
  }, [currentRoom, selectedHardId]);

  // Count completed items per location for nav progress pills (e.g. Nhà 0/10)
  const locationProgress = useMemo(() => {
    const counts: Record<'home' | 'school' | 'park', number> = {
      home: foundRadarIds.home.length,
      school: foundRadarIds.school.length,
      park: foundRadarIds.park.length,
    };
    CATALOG.locations.forEach((loc) => {
      if (loc.id === 'home' || loc.id === 'school') {
        let done = 0;
        loc.rooms.forEach((r) => {
          r.items.forEach((it) => {
            if (completedEasyIds.includes(it.id)) done += 1;
          });
        });
        counts[loc.id] = Math.min(10, done + foundRadarIds[loc.id].length);
      }
    });
    return counts;
  }, [completedEasyIds, foundRadarIds]);

  // Dynamic quest outfit unlocks
  const unlockedQuestOutfits = useMemo(() => {
    const list: string[] = [];
    const studyRoom = CATALOG.locations[0].rooms.find((r) => r.id === 'study_room');
    const studyDoneCount =
      studyRoom?.items.filter((i) => completedEasyIds.includes(i.id)).length || 0;
    if (studyDoneCount >= 2 || completedHardIds.length >= 1) {
      list.push('lab_goggles');
    }
    if (
      completedEasyIds.includes('water_bottle') ||
      completedHardIds.some((id) => id.startsWith('living_'))
    ) {
      list.push('cloud_hat');
    }
    if (completedHardIds.some((id) => id.endsWith('boss'))) {
      list.push('astronaut_helmet');
    }
    return list;
  }, [completedEasyIds, completedHardIds]);

  const isEasyItemUnlocked = (itemIndex: number) => {
    if (itemIndex === 0) return true;
    const prevItem = currentRoom.items[itemIndex - 1];
    return prevItem ? completedEasyIds.includes(prevItem.id) : false;
  };

  const isHardDiscoveryUnlocked = (discIndex: number, disc: HardDiscovery) => {
    if (discIndex === 0) return true;
    if (disc.kind === 'boss') {
      const regular = currentRoom.discoveries.filter((d) => d.kind === 'discovery');
      return regular.every((d) => completedHardIds.includes(d.id));
    }
    const prev = currentRoom.discoveries[discIndex - 1];
    return prev ? completedHardIds.includes(prev.id) : false;
  };

  const resetToHomeMap = () => {
    playSfx('click', sfxEnabled);
    setIsPlaying(false);
    setPlayCompleted(false);
    setPlayStep(0);
    setSelectedEasyId(null);
    setSelectedHardId(null);
    setTopView('rooms');
  };

  const handleSelectLocation = (nextLocId: 'home' | 'school') => {
    playSfx('click', sfxEnabled);
    setLocationId(nextLocId);
    const loc = CATALOG.locations.find((l) => l.id === nextLocId);
    if (loc && loc.rooms.length > 0) {
      setRoomId(loc.rooms[0].id);
    }
    setSelectedEasyId(null);
    setSelectedHardId(null);
    setIsPlaying(false);
  };

  const handleStartGameplay = () => {
    playSfx('click', sfxEnabled);
    setPlayStep(0);
    setPlayCompleted(false);
    setIsPlaying(true);

    if (difficulty === 'easy' && selectedEasyItem) {
      const prompt =
        lang === 'vi'
          ? EASY_PROMPT_VI[selectedEasyItem.id] || `Chụp ảnh ${selectedEasyItem.name_vi.toLowerCase()} nhé!`
          : selectedEasyItem.step1_prompt;
      speakJoy(prompt, lang, voiceEnabled);
    } else if (difficulty === 'hard' && selectedHardDiscovery) {
      const prompt =
        lang === 'vi' ? selectedHardDiscovery.teaser_vi : selectedHardDiscovery.teaser_en;
      speakJoy(prompt, lang, voiceEnabled);
    }
  };

  const completeCurrentMission = (photoUrl: string) => {
    playSfx('success', sfxEnabled);
    setPlayCompleted(true);

    if (difficulty === 'easy' && selectedEasyItem) {
      const id = selectedEasyItem.id;
      setStarsByItem((prev) => ({ ...prev, [id]: 3 }));
      if (!completedEasyIds.includes(id)) {
        setCompletedEasyIds((prev) => [...prev, id]);
        setCoins((c) => c + 25);
      }
      setJoydex((prev) => [
        {
          id: `dex-${id}-${Date.now()}`,
          title_vi: selectedEasyItem.name_vi,
          title_en: selectedEasyItem.name_en,
          photoUrl,
          badge_vi: ROOM_LABELS[currentRoom.id]?.vi || currentRoom.name,
          badge_en: ROOM_LABELS[currentRoom.id]?.en || currentRoom.name,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    } else if (difficulty === 'hard' && selectedHardDiscovery) {
      const id = selectedHardDiscovery.id;
      const reward = selectedHardDiscovery.kind === 'boss' ? 30 : 70;
      setStarsByItem((prev) => ({ ...prev, [id]: 3 }));
      if (!completedHardIds.includes(id)) {
        setCompletedHardIds((prev) => [...prev, id]);
        setCoins((c) => c + reward);
      }
      setJoydex((prev) => [
        {
          id: `dex-${id}-${Date.now()}`,
          title_vi: selectedHardDiscovery.title_vi,
          title_en: selectedHardDiscovery.title_en,
          photoUrl,
          badge_vi:
            selectedHardDiscovery.principle_name_vi ||
            (selectedHardDiscovery.kind === 'boss' ? 'Thử thách căn phòng' : 'Khám phá'),
          badge_en:
            selectedHardDiscovery.principle_name_en ||
            (selectedHardDiscovery.kind === 'boss' ? 'Room Boss' : 'Discovery'),
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const isPreviewOpen =
    topView === 'rooms' &&
    !isPlaying &&
    ((difficulty === 'easy' && selectedEasyItem !== null) ||
      (difficulty === 'hard' && selectedHardDiscovery !== null));

  // Helper to get prompts for current gameplay step
  const getGameplayPrompts = (): {
    vi: string;
    en: string;
    stepBadgeVi: string;
    stepBadgeEn: string;
    needsChoice?: boolean;
    choices?: Array<{ vi: string; en: string }>;
  } => {
    if (difficulty === 'easy' && selectedEasyItem) {
      const viName = selectedEasyItem.name_vi.toLowerCase();
      const enName = selectedEasyItem.name_en.toLowerCase();
      const stepNum = playStep + 1;
      const badgeVi = `Bước ${stepNum} · ${selectedEasyItem.name_vi}`;
      const badgeEn = selectedEasyItem.name_en;

      if (playStep === 0) {
        return {
          vi: EASY_PROMPT_VI[selectedEasyItem.id] || `Chụp ảnh ${viName} nhé!`,
          en: selectedEasyItem.step1_prompt,
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
        };
      }
      if (playStep === 1) {
        return {
          vi: `Chạm nhẹ vào ${viName} hoặc đặt một món nhỏ bên cạnh rồi chụp ảnh cho Anh Joy xem nhé!`,
          en: `Touch the ${enName} gently or place a small item beside it, then snap a photo!`,
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
        };
      }
      if (playStep === 2) {
        return {
          vi: `Đố em vì sao ${viName} lại có hình dáng và chất liệu như vậy?`,
          en: `Why do you think the ${enName} has this shape and material?`,
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
          needsChoice: true,
          choices: [
            {
              vi: 'Để chắc chắn, bền và dễ sử dụng hằng ngày!',
              en: 'To stay sturdy, durable, and easy to use every day!',
            },
            {
              vi: 'Để giúp em học tập và sinh hoạt thuận tiện hơn!',
              en: 'To help us learn and do daily tasks comfortably!',
            },
          ],
        };
      }
      return {
        vi: `Thực hành STEM: Hãy sắp xếp góc quanh ${viName} thật gọn gàng rồi chụp ảnh kết quả nhé!`,
        en: `STEM Practice: Arrange the space around the ${enName} neatly and photograph your result!`,
        stepBadgeVi: badgeVi,
        stepBadgeEn: badgeEn,
      };
    }

    if (difficulty === 'hard' && selectedHardDiscovery) {
      const stepNum = playStep + 1;
      const badgeVi = `Bước ${stepNum} · ${
        selectedHardDiscovery.kind === 'boss'
          ? 'Thử thách căn phòng'
          : selectedHardDiscovery.order_label.replace('Discovery', 'Khám phá')
      }`;
      const badgeEn = selectedHardDiscovery.title_en;

      if (playStep === 0) {
        return {
          vi: `${selectedHardDiscovery.teaser_vi} Trước tiên, hãy tìm món đồ để thử và chụp ảnh nhé!`,
          en: `${selectedHardDiscovery.teaser_en} First, find an item to test and snap a photo!`,
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
        };
      }
      if (playStep === 1) {
        return {
          vi: `Đoán thử cùng Anh Joy: ${selectedHardDiscovery.teaser_vi}`,
          en: `Make a prediction with Joy: ${selectedHardDiscovery.teaser_en}`,
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
          needsChoice: true,
          choices: [
            { vi: 'Em đoán là ĐƯỢC nếu đặt khéo léo!', en: 'I bet YES if we arrange it cleverly!' },
            { vi: 'Em muốn thử thay đổi cách gấp / sắp xếp!', en: 'Let us test folding or arranging it!' },
          ],
        };
      }
      if (playStep === 2) {
        return {
          vi: 'Làm thử Cấp 1 nào! Em hãy bố trí thí nghiệm nhỏ của em rồi chụp ảnh nhé!',
          en: 'Time for Level 1! Set up your mini experiment and snap a photo!',
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
        };
      }
      if (playStep === 3) {
        return {
          vi: 'Cấp 2 & 3: Thử cải tiến để vững hơn hoặc rõ hơn kỷ lục vừa rồi và chụp ảnh nhé!',
          en: 'Levels 2 & 3: Upgrade your setup to beat your first try and snap a photo!',
          stepBadgeVi: badgeVi,
          stepBadgeEn: badgeEn,
        };
      }
      return {
        vi: selectedHardDiscovery.principle_name_vi
          ? `Bí mật khoa học: "${selectedHardDiscovery.principle_name_vi}"! Nhấn Mở bí mật để nhận thưởng nhé!`
          : `Tuyệt vời! Em đã chinh phục "${selectedHardDiscovery.title_vi}"!`,
        en: selectedHardDiscovery.principle_name_en
          ? `Science Secret: "${selectedHardDiscovery.principle_name_en}"! Unlock your reward card!`
          : `Amazing! You conquered "${selectedHardDiscovery.title_en}"!`,
        stepBadgeVi: badgeVi,
        stepBadgeEn: badgeEn,
        needsChoice: true,
        choices: [
          { vi: '🎉 Mở thẻ bí mật & Nhận thưởng!', en: '🎉 Unlock Secret Card & Claim Reward!' },
        ],
      };
    }

    return {
      vi: '',
      en: '',
      stepBadgeVi: '',
      stepBadgeEn: '',
    };
  };

  // Rooms that have Hard Discoveries in current location (for empty-state quick jumps)
  const roomsWithDiscoveries = useMemo(
    () => currentLocation.rooms.filter((r) => r.discoveries.length > 0),
    [currentLocation]
  );

  return (
    <div className="toybox-canvas min-h-screen w-full pb-10">
      {/* Global Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-15 max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 xl:px-9">
          <button
            type="button"
            aria-label={lang === 'vi' ? 'JoySnap, về trang chủ' : 'JoySnap, go to home'}
            onClick={() => {
              if (isPlaying && !playCompleted) {
                setConfirmExitOpen(true);
              } else {
                resetToHomeMap();
              }
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <span className="grid size-9 place-items-center rounded-xl border border-green-300 bg-green-100 text-green-700">
              <Sprout className="size-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-950">JoySnap</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Star Counter */}
            <div
              data-testid="star-counter"
              className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-sm font-extrabold text-amber-900"
            >
              <span aria-hidden="true" className="text-amber-600">
                ★
              </span>
              <span>{totalStars}</span>
            </div>

            {/* Language Switcher */}
            <div
              role="group"
              aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
              className="flex gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5"
            >
              <button
                type="button"
                lang="en"
                aria-pressed={lang === 'en'}
                onClick={() => {
                  playSfx('click', sfxEnabled);
                  setLang('en');
                }}
                className={`min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                  lang === 'en' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                lang="vi"
                aria-pressed={lang === 'vi'}
                onClick={() => {
                  playSfx('click', sfxEnabled);
                  setLang('vi');
                }}
                className={`min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                  lang === 'vi' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                Tiếng Việt
              </button>
            </div>

            {/* Sun Coins */}
            <span
              data-testid="coin-counter"
              aria-label={`${coins} ${lang === 'vi' ? 'Xu Mặt Trời' : 'Sun Coins'}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-2.5 text-sm font-extrabold text-orange-900"
            >
              <Sun className="size-4 shrink-0" />
              <span>{coins}</span>
            </span>

            {/* JoyDex Button */}
            <button
              type="button"
              onClick={() => {
                playSfx('click', sfxEnabled);
                setJoydexOpen(true);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <BookOpen className="size-4 shrink-0" />
              <span>JoyDex ({joydex.length})</span>
            </button>

            {/* Wardrobe Button */}
            <button
              type="button"
              onClick={() => {
                playSfx('click', sfxEnabled);
                setWardrobeOpen(true);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <Shirt className="size-4 shrink-0" />
              <span>{lang === 'vi' ? 'Tủ đồ' : 'Wardrobe'}</span>
            </button>

            {/* Settings Button */}
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Cài đặt' : 'Settings'}
              onClick={() => {
                playSfx('click', sfxEnabled);
                setSettingsOpen(true);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <Settings className="size-4 shrink-0" />
              <span>{lang === 'vi' ? 'Cài đặt' : 'Settings'}</span>
            </button>

            {/* Back button shown in header during gameplay */}
            {isPlaying && (
              <button
                type="button"
                onClick={() => {
                  if (playCompleted) {
                    setIsPlaying(false);
                    setPlayCompleted(false);
                  } else {
                    setConfirmExitOpen(true);
                  }
                }}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
              >
                <ArrowLeft className="size-4 shrink-0" />
                <span>
                  {difficulty === 'easy'
                    ? lang === 'vi'
                      ? 'Chọn đồ vật'
                      : 'Choose object'
                    : lang === 'vi'
                      ? 'Chọn nhiệm vụ'
                      : 'Choose mission'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 xl:px-9">
        {/* Main Mode Navigation (shown when not in preview/gameplay/encyclopedia) */}
        {!isPlaying && !isPreviewOpen && topView !== 'encyclopedia' && (
          <nav
            aria-label={lang === 'vi' ? 'Chế độ chơi' : 'Game modes'}
            className="mx-auto mb-5 flex max-w-5xl flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={topView === 'rooms'}
              onClick={() => {
                playSfx('click', sfxEnabled);
                setTopView('rooms');
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500 aria-pressed:border-teal-700 aria-pressed:bg-teal-100"
            >
              <House className="size-4 shrink-0" />
              <span>{lang === 'vi' ? 'Khám phá phòng' : 'Rooms'}</span>
            </button>

            <button
              type="button"
              aria-pressed={topView === 'radar'}
              onClick={() => {
                playSfx('click', sfxEnabled);
                setTopView('radar');
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500 aria-pressed:border-teal-700 aria-pressed:bg-teal-100"
            >
              <Radar className="size-4 shrink-0" />
              <span>{lang === 'vi' ? 'Săn Đồ Vật' : 'JoyRadar Hunt'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('click', sfxEnabled);
                setTopView('rooms');
                setDifficulty('easy');
                setSelectedEasyId(null);
                setSelectedHardId(null);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              {lang === 'vi' ? 'Đồ vật · Dễ' : 'Objects · Easy'}
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('click', sfxEnabled);
                setTopView('rooms');
                setDifficulty('hard');
                setSelectedEasyId(null);
                setSelectedHardId(null);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              {lang === 'vi' ? 'Khám phá · Khó' : 'Discovery · Hard'}
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('click', sfxEnabled);
                setTopView('encyclopedia');
              }}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              {lang === 'vi' ? 'Bách khoa' : 'Encyclopedia'}
            </button>

            {topView === 'rooms' && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectLocation('home')}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
                >
                  {LOCATION_LABELS.home[lang]} {locationProgress.home}/10
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectLocation('school')}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
                >
                  {LOCATION_LABELS.school[lang]} {locationProgress.school}/10
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click', sfxEnabled);
                    setTopView('radar');
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
                >
                  {LOCATION_LABELS.park[lang]} {locationProgress.park}/10
                </button>
              </>
            )}
          </nav>
        )}

        {/* VIEW 1: ENCYCLOPEDIA */}
        {topView === 'encyclopedia' && !isPlaying && (
          <EncyclopediaView
            lang={lang}
            entries={encyclopediaEntries}
            onBack={() => setTopView('rooms')}
            onShutter={() => playSfx('shutter', sfxEnabled)}
            onSnapNew={(photoUrl) => {
              playSfx('success', sfxEnabled);
              const newEntry: EncyclopediaEntry = {
                id: `enc-${Date.now()}`,
                photoUrl,
                title_vi: 'Khám phá quanh em',
                title_en: 'Everyday Discovery',
                summary_vi:
                  'Mỗi đồ vật quanh em đều được thiết kế với hình dáng và chất liệu riêng để phục vụ cuộc sống!',
                summary_en:
                  'Every object around us is designed with specific shapes and materials to help in daily life!',
                favorite: false,
              };
              setEncyclopediaEntries((prev) => [newEntry, ...prev]);
              setCoins((c) => c + 10);
            }}
            onToggleFavorite={(id) => {
              setEncyclopediaEntries((prev) =>
                prev.map((e) => (e.id === id ? { ...e, favorite: !e.favorite } : e))
              );
            }}
          />
        )}

        {/* VIEW 2: JOYRADAR HUNT */}
        {topView === 'radar' && !isPlaying && (
          <JoyRadarView
            lang={lang}
            equippedId={equippedOutfit}
            foundRadarIds={foundRadarIds}
            materialsCollected={materialsCollected}
            expeditionDoneCount={expeditionDoneCount}
            onSpeak={(txt) => speakJoy(txt, lang, voiceEnabled)}
            onTickle={() => playSfx('giggle', sfxEnabled)}
            onShutter={() => playSfx('shutter', sfxEnabled)}
            onFoundTarget={(loc, target: RadarTarget, photoUrl) => {
              playSfx('success', sfxEnabled);
              setFoundRadarIds((prev) => ({
                ...prev,
                [loc]: prev[loc].includes(target.id) ? prev[loc] : [...prev[loc], target.id],
              }));
              const matLabel = lang === 'vi' ? target.material_vi : target.material_en;
              setMaterialsCollected((prev) =>
                prev.includes(matLabel) ? prev : [...prev, matLabel]
              );
              setCoins((c) => c + 15);
              setJoydex((prev) => [
                {
                  id: `radar-${target.id}-${Date.now()}`,
                  title_vi: target.name_vi,
                  title_en: target.name_en,
                  photoUrl,
                  badge_vi: `JoyRadar · ${LOCATION_LABELS[loc].vi}`,
                  badge_en: `JoyRadar · ${LOCATION_LABELS[loc].en}`,
                  timestamp: new Date().toISOString(),
                },
                ...prev,
              ]);
            }}
            onFreeSnap={(loc, photoUrl) => {
              playSfx('success', sfxEnabled);
              setCoins((c) => c + 10);
              setJoydex((prev) => [
                {
                  id: `free-${Date.now()}`,
                  title_vi: 'Chụp tự do',
                  title_en: 'Free Snap',
                  photoUrl,
                  badge_vi: LOCATION_LABELS[loc].vi,
                  badge_en: LOCATION_LABELS[loc].en,
                  timestamp: new Date().toISOString(),
                },
                ...prev,
              ]);
            }}
            onExpeditionSnap={(idx, photoUrl) => {
              playSfx('success', sfxEnabled);
              setExpeditionDoneCount((c) => Math.min(3, Math.max(c, idx + 1)));
              setCoins((c) => c + 20);
              setJoydex((prev) => [
                {
                  id: `exp-${Date.now()}`,
                  title_vi: `Thám hiểm #${idx + 1}`,
                  title_en: `Expedition #${idx + 1}`,
                  photoUrl,
                  badge_vi: 'Chuyến Thám Hiểm',
                  badge_en: 'Expedition',
                  timestamp: new Date().toISOString(),
                },
                ...prev,
              ]);
            }}
            onOpenMysteryBox={() => {
              playSfx('success', sfxEnabled);
              const mysteryItems = WARDROBE_ITEMS.filter((w) => w.unlockType === 'mystery');
              const nextUnowned = mysteryItems.find((w) => !ownedOutfits.includes(w.id));
              if (nextUnowned) {
                setOwnedOutfits((prev) => [...prev, nextUnowned.id]);
                setEquippedOutfit(nextUnowned.id);
              }
              setMaterialsCollected([]);
            }}
          />
        )}

        {/* VIEW 3: ACTIVE 3-COLUMN GAMEPLAY SCREEN */}
        {isPlaying && (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(310px,1fr)] lg:gap-7">
            <div className="min-w-0">
              {playCompleted ? (
                <section className="rounded-[28px] border-2 border-amber-300 bg-gradient-to-b from-[#FFFDF5] via-[#FFF8E5] to-[#FEF1CE] p-6 text-center shadow-[0_8px_0_#E6CFA0] sm:p-8 space-y-5">
                  <div className="mx-auto flex justify-center">
                    <AnhJoyMascot
                      mood="happy"
                      equippedId={equippedOutfit}
                      className="h-44 w-44"
                      onTickle={() => playSfx('giggle', sfxEnabled)}
                      onOpenWardrobe={() => setWardrobeOpen(true)}
                    />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1 text-xs font-black text-emerald-800">
                      <Sparkles className="size-4" />
                      <span>{lang === 'vi' ? 'HOÀN THÀNH XUẤT SẮC!' : 'MISSION COMPLETE!'}</span>
                    </span>
                    <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
                      {difficulty === 'easy' && selectedEasyItem
                        ? `${selectedEasyItem.name_vi} · ${selectedEasyItem.name_en}`
                        : selectedHardDiscovery
                          ? `${selectedHardDiscovery.title_vi} · ${selectedHardDiscovery.title_en}`
                          : ''}
                    </h1>
                    <p className="mx-auto max-w-lg text-sm font-semibold text-slate-700 sm:text-base">
                      {lang === 'vi'
                        ? 'Em đã nhận được 3 Sao vàng, Xu Mặt Trời và một thẻ mới trong bộ sưu tập JoyDex!'
                        : 'You earned 3 Gold Stars, Sun Coins, and a brand-new card in your JoyDex!'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setJoydexOpen(true)}
                      className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-500 bg-yellow-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_5px_0_#CA8A04] hover:bg-yellow-300"
                    >
                      <BookOpen className="size-4" />
                      <span>{lang === 'vi' ? 'Xem thẻ JoyDex' : 'View JoyDex Card'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setPlayCompleted(false);
                        setSelectedEasyId(null);
                        setSelectedHardId(null);
                      }}
                      className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-orange-600 bg-orange-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_5px_0_#C2410C] hover:bg-orange-400"
                    >
                      <span>{lang === 'vi' ? 'Tiếp tục khám phá' : 'Keep Exploring'}</span>
                      <ArrowRight className="size-4" />
                    </button>
                  </div>
                </section>
              ) : (
                (() => {
                  const promptInfo = getGameplayPrompts();
                  const totalStepsCount =
                    difficulty === 'easy' ? EASY_STEPS.length : HARD_STEPS.length;
                  const sampleImg =
                    difficulty === 'easy' && selectedEasyItem
                      ? `/objects/${selectedEasyItem.id}.webp`
                      : selectedHardDiscovery?.kind === 'boss'
                        ? '/discoveries/relic-boss.webp'
                        : '/discoveries/relic-1.webp';

                  return (
                    <section className="mx-auto grid w-full max-w-6xl items-stretch gap-4 py-1 xl:grid-cols-12">
                      {/* Left Column: Speech Bubble + 3D Anh Joy */}
                      <div className="flex flex-col items-center justify-between gap-4 rounded-[28px] border-2 border-sky-300 bg-gradient-to-b from-[#ECFAFF] via-[#F5FCFF] to-[#E6F6FE] p-5 sm:p-6 toybox-card-sky-shadow xl:col-span-5">
                        <div className="w-full space-y-3">
                          <div className="relative rounded-3xl border-2 border-sky-300 bg-white p-5 shadow-[0_5px_0_#BAE6FD]">
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                data-testid="replay-audio-btn"
                                onClick={() =>
                                  speakJoy(
                                    lang === 'vi' ? promptInfo.vi : promptInfo.en,
                                    lang,
                                    voiceEnabled
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-sky-300 bg-sky-50 px-3.5 py-1 text-xs font-extrabold text-sky-700 transition-colors hover:bg-sky-100"
                              >
                                <Volume2 className="size-4" />
                                <span>{lang === 'vi' ? 'Nghe lại' : 'Replay'}</span>
                              </button>

                              <span className="rounded-2xl bg-slate-100 px-3 py-1 text-right leading-tight text-xs font-extrabold text-slate-600">
                                <span lang="vi" className="block">
                                  {promptInfo.stepBadgeVi}
                                </span>
                                <span
                                  lang="en"
                                  className="block text-[11px] font-medium text-slate-500"
                                >
                                  {promptInfo.stepBadgeEn}
                                </span>
                              </span>
                            </div>

                            <p
                              data-testid="vietnamese-prompt"
                              lang="vi"
                              className="text-xl leading-snug font-extrabold text-slate-900 sm:text-2xl"
                            >
                              {promptInfo.vi}
                            </p>
                            <p
                              data-testid="english-prompt"
                              lang="en"
                              className="mt-1.5 text-sm leading-snug font-medium text-slate-500 sm:text-base"
                            >
                              {promptInfo.en}
                            </p>

                            <div
                              aria-hidden="true"
                              className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-sky-300 bg-white"
                            />
                          </div>
                        </div>

                        <div className="pt-1">
                          <AnhJoyMascot
                            mood="idle"
                            equippedId={equippedOutfit}
                            className="h-48 w-48 sm:h-56 sm:w-56"
                            onTickle={() => playSfx('giggle', sfxEnabled)}
                            onOpenWardrobe={() => setWardrobeOpen(true)}
                          />
                        </div>
                      </div>

                      {/* Middle Column: Camera Viewfinder or Interactive Choice */}
                      <div className="flex flex-col justify-between gap-4 rounded-[28px] border-2 border-[#EDE4CE] bg-white p-5 sm:p-6 toybox-card-shadow xl:col-span-7">
                        {promptInfo.needsChoice && promptInfo.choices ? (
                          <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3.5 rounded-3xl border-2 border-[#E6D9BE] bg-gradient-to-b from-amber-50/70 to-sky-50/70 p-6">
                            {promptInfo.choices.map((ch, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  playSfx('click', sfxEnabled);
                                  if (playStep + 1 >= totalStepsCount) {
                                    completeCurrentMission(sampleImg);
                                  } else {
                                    setPlayStep((s) => s + 1);
                                  }
                                }}
                                className="w-full max-w-md cursor-pointer rounded-2xl border-2 border-sky-400 bg-white px-5 py-4 text-left shadow-[0_4px_0_#7DD3FC] transition hover:-translate-y-0.5 hover:bg-sky-50"
                              >
                                <p className="text-base font-extrabold text-slate-900">{ch.vi}</p>
                                <p className="mt-0.5 text-xs font-medium text-slate-500">{ch.en}</p>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <CameraViewfinder
                            lang={lang}
                            sampleImage={sampleImg}
                            sampleLabel={
                              difficulty === 'easy'
                                ? selectedEasyItem?.name_vi
                                : selectedHardDiscovery?.title_vi
                            }
                            onShutterSound={() => playSfx('shutter', sfxEnabled)}
                            onPhotoConfirmed={(photoUrl) => {
                              if (playStep + 1 >= totalStepsCount) {
                                completeCurrentMission(photoUrl);
                              } else {
                                playSfx('success', sfxEnabled);
                                setPlayStep((s) => s + 1);
                              }
                            }}
                          />
                        )}

                        <div>
                          <button
                            type="button"
                            onClick={() => setConfirmExitOpen(true)}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-extrabold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50 active:translate-y-[2px]"
                          >
                            {lang === 'vi' ? 'Không có vật này' : "Don't have this item"}
                          </button>
                        </div>
                      </div>
                    </section>
                  );
                })()
              )}
            </div>

            {/* Right Column Aside: Step Roadmap Tracker */}
            <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <p className="text-xs font-black tracking-wider text-sky-800 uppercase">
                {lang === 'vi' ? 'LỘ TRÌNH' : 'ROADMAP'} ·{' '}
                {difficulty === 'easy' && selectedEasyItem
                  ? (lang === 'vi'
                      ? selectedEasyItem.name_vi
                      : selectedEasyItem.name_en
                    ).toUpperCase()
                  : selectedHardDiscovery
                    ? (lang === 'vi'
                        ? selectedHardDiscovery.title_vi
                        : selectedHardDiscovery.title_en
                      ).toUpperCase()
                    : ''}
              </p>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-amber-50 p-1.5">
                  <img
                    src={
                      difficulty === 'easy' && selectedEasyItem
                        ? `/objects/${selectedEasyItem.id}.webp`
                        : '/character/anh-joy-preview.webp'
                    }
                    alt=""
                    className="size-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold text-slate-950">
                    {difficulty === 'easy' && selectedEasyItem
                      ? lang === 'vi'
                        ? selectedEasyItem.name_vi
                        : selectedEasyItem.name_en
                      : selectedHardDiscovery
                        ? lang === 'vi'
                          ? selectedHardDiscovery.title_vi
                          : selectedHardDiscovery.title_en
                        : ''}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {difficulty === 'easy' && selectedEasyItem
                      ? selectedEasyItem.name_en
                      : selectedHardDiscovery?.title_en}
                  </p>
                  <p className="text-xs font-bold text-slate-600">
                    {difficulty === 'easy' && selectedEasyItem
                      ? `${lang === 'vi' ? 'Đồ vật' : 'Object'} ${
                          currentRoom.items.findIndex((i) => i.id === selectedEasyItem.id) + 1
                        } / ${currentRoom.items.length}`
                      : selectedHardDiscovery
                        ? `${lang === 'vi' ? 'Nhiệm vụ' : 'Mission'} ${
                            currentRoom.discoveries.findIndex(
                              (d) => d.id === selectedHardDiscovery.id
                            ) + 1
                          } / ${currentRoom.discoveries.length}`
                        : ''}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {(difficulty === 'easy' ? EASY_STEPS : HARD_STEPS).map((st, idx) => {
                  const isCurrent = !playCompleted && idx === playStep;
                  const isDone = playCompleted || idx < playStep;
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                        isCurrent
                          ? 'border-sky-400 bg-sky-50/80'
                          : isDone
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200/80 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-xl text-xs font-black ${
                            isCurrent
                              ? 'bg-sky-700 text-white'
                              : isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="size-4" /> : idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-slate-950">
                            {lang === 'vi' ? st.title_vi : st.title_en}
                          </p>
                          <p className="truncate text-xs font-medium text-slate-500">
                            {lang === 'vi' ? st.sub_vi : st.sub_en}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-slate-400" />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs font-extrabold text-amber-950">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-4 fill-amber-400 text-amber-600" />
                  <span>
                    {lang === 'vi' ? 'Sao' : 'Stars'} ·{' '}
                    {difficulty === 'easy'
                      ? selectedEasyItem?.name_vi
                      : selectedHardDiscovery?.title_vi}
                  </span>
                </span>
                <span>
                  {playCompleted ? 3 : 0} / 3 {lang === 'vi' ? 'sao' : 'stars'}
                </span>
              </div>
            </aside>
          </div>
        )}

        {/* VIEW 4: ROOM EXPLORER (Cutaway Map + Catalog OR Catalog + Roadmap Preview Aside) */}
        {topView === 'rooms' && !isPlaying && (
          <div
            className={`grid items-start gap-5 lg:gap-7 ${
              isPreviewOpen
                ? 'lg:grid-cols-[minmax(0,2fr)_minmax(310px,1fr)]'
                : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
            }`}
          >
            {/* Left Cutaway Map Panel (shown when no item roadmap preview is open) */}
            {!isPreviewOpen && (
              <section
                aria-label={LOCATION_LABELS[locationId][lang]}
                className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
              >
                <div
                  role="group"
                  aria-label={lang === 'vi' ? 'Địa điểm' : 'Locations'}
                  className="mb-4 flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={locationId === 'home'}
                    onClick={() => handleSelectLocation('home')}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-extrabold transition ${
                      locationId === 'home'
                        ? 'border-sky-600 bg-sky-700 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                    }`}
                  >
                    <House className="size-4 shrink-0" />
                    <span>{LOCATION_LABELS.home[lang]}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={locationId === 'school'}
                    onClick={() => handleSelectLocation('school')}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-extrabold transition ${
                      locationId === 'school'
                        ? 'border-sky-600 bg-sky-700 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                    }`}
                  >
                    <School className="size-4 shrink-0" />
                    <span>{LOCATION_LABELS.school[lang]}</span>
                  </button>

                  <button
                    type="button"
                    disabled
                    title={lang === 'vi' ? 'Sắp ra mắt' : 'Coming soon'}
                    className="inline-flex min-h-10 cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-sm font-extrabold text-slate-500"
                  >
                    <Lock className="size-4 shrink-0" />
                    <span>{LOCATION_LABELS.park[lang]}</span>
                  </button>
                </div>

                {/* Cutaway Illustration with Interactive Room Hotspots */}
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-amber-200 bg-amber-50">
                  <img
                    alt={
                      locationId === 'home'
                        ? lang === 'vi'
                          ? 'Bản đồ nhà'
                          : 'Home cutaway map'
                        : lang === 'vi'
                          ? 'Bản đồ trường học'
                          : 'School cutaway map'
                    }
                    width={1152}
                    height={864}
                    className="h-full w-full object-cover"
                    src={currentLocation.scene_image || '/scenes/home-cutaway.jpg'}
                  />

                  {currentLocation.rooms.map((room) => {
                    const isSelected = room.id === currentRoom.id;
                    const roomLabel = ROOM_LABELS[room.id]?.[lang] || room.name;
                    const hasHard = room.discoveries.length > 0;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        aria-label={roomLabel}
                        aria-pressed={isSelected}
                        onClick={() => {
                          playSfx('click', sfxEnabled);
                          setRoomId(room.id);
                          setSelectedEasyId(null);
                          setSelectedHardId(null);
                        }}
                        style={{
                          left: `${room.hotspot.x}%`,
                          top: `${room.hotspot.y}%`,
                          width: `${room.hotspot.w}%`,
                          height: `${room.hotspot.h}%`,
                        }}
                        className={`absolute flex cursor-pointer flex-col items-center justify-between rounded-xl border-2 p-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                          isSelected
                            ? 'border-sky-500 bg-sky-400/15 hover:bg-sky-400/25'
                            : 'border-white/80 bg-slate-900/10 hover:border-sky-500 hover:bg-sky-400/20'
                        }`}
                      >
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] leading-tight font-extrabold shadow-xs sm:text-xs ${
                            isSelected ? 'bg-sky-700 text-white' : 'bg-white/95 text-slate-900'
                          }`}
                        >
                          {roomLabel}
                        </span>

                        {difficulty === 'hard' && hasHard && (
                          <span className="self-end rounded-full border border-white bg-orange-500 p-1 text-white shadow-xs">
                            <Search className="size-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Catalog Section (Easy Objects OR Hard Discoveries) */}
            <section aria-labelledby="catalog-title" className="@container min-w-0">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1
                    id="catalog-title"
                    className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl"
                  >
                    {difficulty === 'easy'
                      ? lang === 'vi'
                        ? 'Đồ vật'
                        : 'Objects'
                      : lang === 'vi'
                        ? 'Khám phá'
                        : 'Discovery'}
                  </h1>
                  <span
                    className={`rounded-full border px-3 py-1 text-sm font-bold ${
                      difficulty === 'hard'
                        ? 'border-sky-200 bg-sky-100/90 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {ROOM_LABELS[currentRoom.id]?.[lang] || currentRoom.name}
                  </span>
                </div>

                {/* Dễ / Khó Switcher */}
                <div
                  role="group"
                  aria-label={lang === 'vi' ? 'Chế độ chơi' : 'Difficulty'}
                  className="flex gap-1 rounded-2xl border-2 border-amber-200 bg-amber-50/95 p-1 shadow-xs"
                >
                  <button
                    type="button"
                    aria-pressed={difficulty === 'easy'}
                    onClick={() => {
                      playSfx('click', sfxEnabled);
                      setDifficulty('easy');
                      setSelectedHardId(null);
                    }}
                    className={`min-h-9 cursor-pointer rounded-xl px-3.5 text-xs font-extrabold transition sm:text-sm ${
                      difficulty === 'easy'
                        ? 'bg-white text-amber-950 shadow-sm'
                        : 'text-amber-900 hover:bg-white/80'
                    }`}
                  >
                    {lang === 'vi' ? 'Dễ (Đồ vật)' : 'Easy (Objects)'}
                  </button>

                  <button
                    type="button"
                    aria-pressed={difficulty === 'hard'}
                    onClick={() => {
                      playSfx('click', sfxEnabled);
                      setDifficulty('hard');
                      setSelectedEasyId(null);
                    }}
                    className={`min-h-9 cursor-pointer rounded-xl px-3.5 text-xs font-extrabold transition sm:text-sm ${
                      difficulty === 'hard'
                        ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-[0_3px_0_#C2410C]'
                        : 'text-amber-900 hover:bg-white/80'
                    }`}
                  >
                    {lang === 'vi' ? 'Khó (Khám phá)' : 'Hard (Discovery)'}
                  </button>
                </div>
              </div>

              {/* EASY OBJECT CARDS GRID */}
              {difficulty === 'easy' && (
                <div className="grid grid-cols-2 gap-3 @sm:gap-4 @2xl:grid-cols-3">
                  {currentRoom.items.map((item, idx) => {
                    const unlocked = isEasyItemUnlocked(idx);
                    const isSelected = selectedEasyId === item.id;
                    const earnedStars = starsByItem[item.id] || 0;
                    const pastelBg = CARD_PASTEL_BGS[idx % CARD_PASTEL_BGS.length];

                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`object-card-${item.id}`}
                        aria-pressed={isSelected}
                        disabled={!unlocked}
                        onClick={() => {
                          playSfx('click', sfxEnabled);
                          setSelectedEasyId((prev) => (prev === item.id ? null : item.id));
                        }}
                        className={`flex min-w-0 flex-col gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                          isSelected
                            ? 'cursor-pointer border-2 border-sky-500 ring-2 ring-sky-200'
                            : unlocked
                              ? 'cursor-pointer border-slate-200 hover:border-sky-500'
                              : 'cursor-not-allowed border-slate-200 opacity-95'
                        }`}
                      >
                        <div
                          className={`grid h-28 w-full place-items-center rounded-xl @sm:h-32 @2xl:h-40 ${pastelBg}`}
                        >
                          <img
                            alt=""
                            aria-hidden="true"
                            className="size-24 object-contain @sm:size-28 @2xl:size-36"
                            src={`/objects/${item.id}.webp`}
                          />
                        </div>

                        <div className="flex w-full min-w-0 flex-col gap-2 px-1 @lg:flex-row @lg:justify-between">
                          <span className="min-w-0 leading-snug">
                            <span
                              lang="vi"
                              className="block text-base font-extrabold text-slate-950 @lg:text-lg"
                            >
                              {lang === 'vi' ? item.name_vi : item.name_en}
                            </span>
                            <span
                              lang="en"
                              className="block text-xs font-medium text-slate-600"
                            >
                              {lang === 'vi' ? item.name_en : item.name_vi}
                            </span>
                          </span>

                          <div className="flex shrink-0 flex-wrap items-center gap-1 @lg:flex-col @lg:items-end">
                            <span className="flex gap-0.5" aria-label={`${earnedStars} / 3 sao`}>
                              {[0, 1, 2].map((s) => (
                                <Star
                                  key={s}
                                  className={`size-3.5 fill-current ${
                                    s < earnedStars ? 'text-amber-400' : 'text-slate-300'
                                  }`}
                                />
                              ))}
                            </span>
                            {!unlocked && (
                              <span className="text-xs font-bold text-slate-600">
                                {lang === 'vi' ? 'Chưa mở' : 'Locked'}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Green Anh Joy Helper Card */}
                  <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-green-200 bg-green-50 p-3">
                    <div className="grid h-28 w-full place-items-center rounded-xl bg-green-100/60 @sm:h-32 @2xl:h-40">
                      <img
                        alt=""
                        className="size-24 object-contain @sm:size-28 @2xl:size-36"
                        src="/character/anh-joy-preview.webp"
                      />
                    </div>
                    <div className="space-y-0.5 px-1">
                      <p className="font-extrabold text-green-800">Joy</p>
                      <p className="text-xs leading-relaxed text-green-900 @lg:text-sm">
                        {lang === 'vi'
                          ? 'Em hãy chọn một đồ vật, rồi Anh Joy sẽ cùng em khám phá nhé.'
                          : 'Pick any object and Joy will explore it together with you!'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* HARD DISCOVERY CARDS OR EMPTY STATE */}
              {difficulty === 'hard' &&
                (currentRoom.discoveries.length === 0 ? (
                  <div className="relative overflow-hidden rounded-[28px] border-2 border-amber-200 bg-gradient-to-b from-[#FFFDF5] via-[#FFF8E5] to-[#FEF1CE] p-5 shadow-[0_7px_0_#E6CFA0,0_16px_28px_-14px_rgba(180,83,9,0.18)] sm:p-6">
                    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                      <AnhJoyMascot
                        mood="thinking"
                        equippedId={equippedOutfit}
                        className="h-32 w-32 shrink-0 sm:h-36 sm:w-36"
                        onTickle={() => playSfx('giggle', sfxEnabled)}
                        onOpenWardrobe={() => setWardrobeOpen(true)}
                      />

                      <div className="min-w-0 flex-1 space-y-3">
                        <div>
                          <p className="text-lg font-extrabold text-slate-950">
                            {lang === 'vi'
                              ? 'Phòng này sắp có nhiệm vụ khám phá.'
                              : 'Discovery missions are coming soon to this room.'}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-amber-900/85">
                            {lang === 'vi'
                              ? 'Em có thể chọn một phòng đã có nhiệm vụ ở bên dưới hoặc quay lại chế độ Dễ nhé.'
                              : 'Pick a room with active missions below or switch back to Easy mode!'}
                          </p>
                        </div>

                        <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                          {roomsWithDiscoveries.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => {
                                playSfx('click', sfxEnabled);
                                setRoomId(r.id);
                              }}
                              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-amber-500 bg-yellow-400 px-3.5 py-2 text-xs font-extrabold text-slate-900 shadow-[0_5px_0_#CA8A04] hover:bg-yellow-300 active:translate-y-[2px]"
                            >
                              <span>
                                {lang === 'vi' ? 'Đến ' : 'Go to '}
                                {ROOM_LABELS[r.id]?.[lang] || r.name}
                              </span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setDifficulty('easy')}
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-[0_4px_0_#CBD5E1] hover:bg-slate-50"
                          >
                            <span>
                              {lang === 'vi' ? 'Chơi chế độ Dễ' : 'Switch to Easy mode'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 pt-6 @lg:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-5">
                    {currentRoom.discoveries.map((disc, idx) => {
                      const isBoss = disc.kind === 'boss';
                      const isSecond = idx === 1;
                      const unlocked = isHardDiscoveryUnlocked(idx, disc);
                      const isSelected = selectedHardId === disc.id;
                      const earnedStars = starsByItem[disc.id] || 0;

                      const pillLabel = isBoss
                        ? lang === 'vi'
                          ? 'Thử thách căn phòng'
                          : 'Room Boss'
                        : lang === 'vi'
                          ? `Khám phá ${idx + 1}`
                          : `Discovery ${idx + 1}`;

                      const relicImg = isBoss
                        ? '/discoveries/relic-boss.webp'
                        : isSecond
                          ? '/discoveries/relic-2.webp'
                          : '/discoveries/relic-1.webp';

                      return (
                        <div key={disc.id} className="relative flex min-w-0">
                          <button
                            type="button"
                            data-testid={`discovery-card-${disc.id}`}
                            aria-pressed={isSelected}
                            disabled={!unlocked && !isSelected}
                            onClick={() => {
                              playSfx('click', sfxEnabled);
                              setSelectedHardId((prev) => (prev === disc.id ? null : disc.id));
                            }}
                            className={`group relative flex w-full min-w-0 flex-col items-center rounded-[24px] px-3.5 pt-5 pb-3.5 text-center transition-all ${
                              unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                            } ${
                              isBoss
                                ? 'border-2 border-amber-400 bg-gradient-to-b from-[#351D7A] via-[#2D186B] to-[#231157] text-white shadow-[0_6px_0_#D97706,0_16px_28px_-12px_rgba(49,27,115,0.55)]'
                                : isSecond
                                  ? 'border-2 border-teal-300 bg-gradient-to-b from-[#ECFCF6] via-[#F5FFFC] to-[#D7F7EC] text-slate-900 shadow-[0_6px_0_#5EEAD4,0_16px_26px_-14px_rgba(13,148,136,0.28)] hover:border-teal-400'
                                  : 'border-2 border-sky-300 bg-gradient-to-b from-[#EDF8FF] via-[#F7FCFF] to-[#DDF1FD] text-slate-900 shadow-[0_6px_0_#7DD3FC,0_16px_26px_-14px_rgba(14,116,144,0.28)] hover:border-sky-400'
                            } ${isSelected ? 'ring-3 ring-sky-400' : ''}`}
                          >
                            {/* Gold Crown above Boss Pill */}
                            {isBoss && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 text-amber-400 drop-shadow"
                              >
                                <Crown className="size-6 fill-amber-400" />
                              </span>
                            )}

                            {/* Floating Top Order Pill */}
                            <span
                              className={`absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-0.5 text-[11px] font-black tracking-wide text-white ${
                                isBoss
                                  ? 'bg-gradient-to-r from-purple-500 to-fuchsia-500 shadow-[0_2px_0_#7E22CE]'
                                  : isSecond
                                    ? 'bg-gradient-to-r from-teal-500 to-emerald-500 shadow-[0_2px_0_#0F766E]'
                                    : 'bg-gradient-to-r from-sky-500 to-cyan-500 shadow-[0_2px_0_#0284C7]'
                              }`}
                            >
                              {pillLabel}
                            </span>

                            {/* Title & Subtitle */}
                            <div className="mt-1 flex min-h-16 w-full flex-col justify-center">
                              <p
                                lang="vi"
                                className={`text-base leading-tight font-black @sm:text-[17px] ${
                                  isBoss ? 'text-white' : 'text-slate-950'
                                }`}
                              >
                                {lang === 'vi' ? disc.title_vi : disc.title_en}
                              </p>
                              <p
                                lang="en"
                                className={`mt-0.5 text-[11px] font-semibold ${
                                  isBoss ? 'text-violet-200' : 'text-slate-600'
                                }`}
                              >
                                {lang === 'vi' ? disc.title_en : disc.title_vi}
                              </p>
                            </div>

                            {/* Relic Illustration Box */}
                            <div
                              className={`relative mt-2 grid h-36 w-full place-items-center overflow-hidden rounded-2xl p-2.5 ${
                                isBoss
                                  ? 'border border-violet-500/40 bg-[#1E104A]'
                                  : isSecond
                                    ? 'border border-teal-200/90 bg-[#E7F8F2]'
                                    : 'border border-sky-200/90 bg-[#E0F1F9]'
                              }`}
                            >
                              <img
                                alt=""
                                className="h-28 w-28 object-contain @sm:h-32 @sm:w-32"
                                src={relicImg}
                              />

                              {isBoss ? (
                                <span className="absolute bottom-1.5 inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-950/90 px-2.5 py-0.5 text-[10px] font-extrabold text-violet-100">
                                  <span className="inline-flex items-center gap-0.5">
                                    <Lock className="size-2.5" /> 1
                                  </span>
                                  <span className="inline-flex items-center gap-0.5">
                                    <Lock className="size-2.5" /> 2
                                  </span>
                                </span>
                              ) : (
                                <span className="absolute bottom-1.5 inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-extrabold text-slate-600 shadow-2xs">
                                  <Camera className="size-3" />
                                  <span>{lang === 'vi' ? 'Chụp vẽ thẻ' : 'Snap card'}</span>
                                </span>
                              )}
                            </div>

                            {/* Teaser Question */}
                            <p
                              className={`mt-2 line-clamp-2 min-h-8 text-xs leading-snug font-semibold ${
                                isBoss ? 'text-violet-100' : 'text-slate-700'
                              }`}
                            >
                              {lang === 'vi' ? disc.teaser_vi : disc.teaser_en}
                            </p>

                            {/* Bottom Stars & Sun Coin Reward */}
                            <div className="mt-auto flex w-full items-center justify-between gap-2 pt-3">
                              <span
                                className="flex items-center gap-0.5"
                                aria-label={`${earnedStars} / 3 sao`}
                              >
                                {[0, 1, 2].map((s) => (
                                  <Star
                                    key={s}
                                    className={`size-5 ${
                                      s < earnedStars
                                        ? 'fill-amber-400 text-amber-500'
                                        : isBoss
                                          ? 'fill-violet-700/60 text-violet-400'
                                          : 'fill-amber-100/90 text-amber-300'
                                    }`}
                                  />
                                ))}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-black ${
                                  isBoss
                                    ? 'border-amber-300 bg-amber-400 text-amber-950'
                                    : 'border-amber-300 bg-amber-100 text-amber-900'
                                }`}
                              >
                                +{isBoss ? 30 : 70}
                                <Sun className="size-3.5 fill-amber-400 text-amber-600" />
                              </span>
                            </div>
                          </button>

                          {/* Connector Node between Discovery 1 -> 2 -> Boss */}
                          {idx < currentRoom.discoveries.length - 1 && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 -right-5 z-20 hidden w-5 -translate-y-1/2 items-center justify-center @2xl:flex"
                            >
                              <span className="h-2 w-full rounded-full bg-gradient-to-r from-sky-200 via-amber-200 to-teal-200" />
                              <span className="absolute size-4 rounded-full border-2 border-white bg-amber-300 shadow-xs" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
            </section>

            {/* Right Roadmap Preview Aside (shown when an Easy object or Hard discovery is clicked) */}
            {isPreviewOpen && (
              <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black tracking-wider text-sky-800 uppercase">
                    {difficulty === 'easy'
                      ? lang === 'vi'
                        ? 'XEM TRƯỚC LỘ TRÌNH'
                        : 'ROADMAP PREVIEW'
                      : lang === 'vi'
                        ? 'NHIỆM VỤ CỦA BÉ'
                        : 'YOUR MISSION'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEasyId(null);
                      setSelectedHardId(null);
                    }}
                    className="cursor-pointer text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    {lang === 'vi' ? '← Bản đồ' : '← Map'}
                  </button>
                </div>

                {/* Selected Item Summary Banner */}
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-amber-50 p-1.5">
                    <img
                      src={
                        difficulty === 'easy' && selectedEasyItem
                          ? `/objects/${selectedEasyItem.id}.webp`
                          : '/character/anh-joy-preview.webp'
                      }
                      alt=""
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-extrabold text-slate-950">
                      {difficulty === 'easy' && selectedEasyItem
                        ? lang === 'vi'
                          ? selectedEasyItem.name_vi
                          : selectedEasyItem.name_en
                        : selectedHardDiscovery
                          ? lang === 'vi'
                            ? selectedHardDiscovery.title_vi
                            : selectedHardDiscovery.title_en
                          : ''}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {difficulty === 'easy' && selectedEasyItem
                        ? selectedEasyItem.name_en
                        : selectedHardDiscovery?.title_en}
                    </p>
                    <p className="text-xs font-bold text-slate-600">
                      {difficulty === 'easy' && selectedEasyItem
                        ? `${lang === 'vi' ? 'Đồ vật' : 'Object'} ${
                            currentRoom.items.findIndex((i) => i.id === selectedEasyItem.id) + 1
                          } / ${currentRoom.items.length}`
                        : selectedHardDiscovery
                          ? `${lang === 'vi' ? 'Nhiệm vụ' : 'Mission'} ${
                              currentRoom.discoveries.findIndex(
                                (d) => d.id === selectedHardDiscovery.id
                              ) + 1
                            } / ${currentRoom.discoveries.length}`
                          : ''}
                    </p>
                  </div>
                </div>

                {/* Step List */}
                <div className="space-y-2.5">
                  {(difficulty === 'easy' ? EASY_STEPS : HARD_STEPS).map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs font-black text-slate-700">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-slate-950">
                            {lang === 'vi' ? step.title_vi : step.title_en}
                          </p>
                          <p className="truncate text-xs font-medium text-slate-500">
                            {lang === 'vi' ? step.sub_vi : step.sub_en}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-slate-400" />
                    </div>
                  ))}
                </div>

                {/* Tactile Orange Start CTA */}
                <button
                  type="button"
                  data-testid="discovery-start-btn"
                  onClick={handleStartGameplay}
                  className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-orange-600 bg-orange-400 px-5 py-3 text-base font-extrabold text-orange-950 shadow-[0_5px_0_#EA580C] transition hover:bg-orange-400/90 active:translate-y-[3px] active:shadow-[0_2px_0_#EA580C]"
                >
                  <span>{lang === 'vi' ? 'Bắt đầu' : 'Start'}</span>
                  <ArrowRight className="size-5" />
                </button>
              </aside>
            )}
          </div>
        )}
      </main>

      {/* MODALS */}
      <JoyDexModal
        open={joydexOpen}
        onClose={() => setJoydexOpen(false)}
        lang={lang}
        entries={joydex}
      />

      <WardrobeModal
        open={wardrobeOpen}
        onClose={() => setWardrobeOpen(false)}
        lang={lang}
        coins={coins}
        ownedIds={ownedOutfits}
        unlockedQuestIds={unlockedQuestOutfits}
        equippedId={equippedOutfit}
        onBuyOrEquip={(itemId, cost) => {
          playSfx('click', sfxEnabled);
          if (ownedOutfits.includes(itemId)) {
            setEquippedOutfit((prev) => (prev === itemId ? null : itemId));
          } else if (coins >= cost) {
            setCoins((c) => c - cost);
            setOwnedOutfits((prev) => [...prev, itemId]);
            setEquippedOutfit(itemId);
            playSfx('success', sfxEnabled);
          }
        }}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        lang={lang}
        onChangeLang={(next) => {
          playSfx('click', sfxEnabled);
          setLang(next);
        }}
        voiceEnabled={voiceEnabled}
        onToggleVoice={setVoiceEnabled}
        sfxEnabled={sfxEnabled}
        onToggleSfx={setSfxEnabled}
      />

      <ExitConfirmModal
        open={confirmExitOpen}
        onCancel={() => setConfirmExitOpen(false)}
        onConfirm={() => {
          setConfirmExitOpen(false);
          setIsPlaying(false);
          setPlayStep(0);
          setPlayCompleted(false);
        }}
        lang={lang}
      />
    </div>
  );
}

export default App;
