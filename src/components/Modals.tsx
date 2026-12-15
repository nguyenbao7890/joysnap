import React from 'react';
import { X, Sun, Check } from 'lucide-react';
import { Language, WARDROBE_ITEMS } from '../data/gameData';
import { AnhJoySvg } from './AnhJoyMascot';

export interface JoyDexEntry {
  id: string;
  title_vi: string;
  title_en: string;
  photoUrl: string;
  badge_vi: string;
  badge_en: string;
  timestamp: string;
}

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  title,
  closeLabel,
  maxWidthClass = 'w-[min(94vw,46rem)]',
  children,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`m-auto max-h-[90dvh] ${maxWidthClass} overflow-y-auto rounded-3xl border-2 border-amber-200 bg-amber-50 p-5 text-slate-950 shadow-2xl sm:p-7`}
      >
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-amber-200 bg-white text-slate-700 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <X className="size-5" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
};

export const JoyDexModal: React.FC<{
  open: boolean;
  onClose: () => void;
  lang: Language;
  entries: JoyDexEntry[];
}> = ({ open, onClose, lang, entries }) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="JoyDex"
      closeLabel={lang === 'vi' ? 'Đóng JoyDex' : 'Close JoyDex'}
    >
      <p className="mb-4 font-semibold text-slate-700">
        {lang === 'vi'
          ? 'JoyDex là nơi lưu những chiếc thẻ và bức ảnh em đã sưu tập khi khám phá.'
          : 'JoyDex keeps all the cards and photos you collect while exploring.'}
      </p>

      {entries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-amber-300 bg-white/70 p-4 text-slate-700">
          {lang === 'vi'
            ? 'Em hãy hoàn thành một thử thách chụp ảnh để nhận thẻ JoyDex đầu tiên nhé.'
            : 'Complete a photo challenge to earn your very first JoyDex card!'}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-white p-3 shadow-xs"
            >
              <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-amber-50 p-1.5">
                <img src={entry.photoUrl} alt="" className="size-full object-contain" />
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800">
                  {lang === 'vi' ? entry.badge_vi : entry.badge_en}
                </span>
                <p className="mt-1 truncate text-base font-extrabold text-slate-950">
                  {lang === 'vi' ? entry.title_vi : entry.title_en}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {lang === 'vi' ? entry.title_en : entry.title_vi}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
};

export const WardrobeModal: React.FC<{
  open: boolean;
  onClose: () => void;
  lang: Language;
  coins: number;
  ownedIds: string[];
  unlockedQuestIds: string[];
  equippedId: string | null;
  onBuyOrEquip: (itemId: string, cost: number) => void;
}> = ({
  open,
  onClose,
  lang,
  coins,
  ownedIds,
  unlockedQuestIds,
  equippedId,
  onBuyOrEquip,
}) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={lang === 'vi' ? 'Tủ đồ' : 'Wardrobe'}
      closeLabel={lang === 'vi' ? 'Đóng Tủ đồ' : 'Close Wardrobe'}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2">
        <div className="relative isolate size-32">
          <div className="size-full" data-testid="anh-joy-3d" role="img" aria-label="Joy (happy)">
            <AnhJoySvg mood="happy" equippedId={equippedId} />
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-sm font-extrabold text-amber-950">
          <Sun className="size-4 text-amber-600" />
          <span>
            {coins} {lang === 'vi' ? 'Xu Mặt Trời' : 'Sun Coins'}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {WARDROBE_ITEMS.map((item) => {
          const isOwned = ownedIds.includes(item.id);
          const isEquipped = equippedId === item.id;
          const isUnlocked =
            item.unlockType === 'coin' || isOwned || unlockedQuestIds.includes(item.id);
          const canAfford = coins >= item.cost;

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white p-4 shadow-2xs"
            >
              <div>
                <p className="text-base font-extrabold text-slate-950">
                  {lang === 'vi' ? item.name_vi : item.name_en}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {lang === 'vi' ? item.name_en : item.name_vi}
                </p>
                {item.condition_vi && (
                  <p className="mt-2 text-xs leading-relaxed font-semibold text-slate-700">
                    {lang === 'vi' ? item.condition_vi : item.condition_en}
                  </p>
                )}
              </div>

              <div>
                {isOwned ? (
                  <button
                    type="button"
                    onClick={() => onBuyOrEquip(item.id, 0)}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-4 py-1.5 text-xs font-extrabold transition ${
                      isEquipped
                        ? 'border-emerald-600 bg-emerald-500 text-white shadow-[0_3px_0_#047857]'
                        : 'border-sky-400 bg-sky-100 text-sky-900 shadow-[0_3px_0_#38BDF8] hover:bg-sky-200'
                    }`}
                  >
                    {isEquipped && <Check className="size-3.5" />}
                    <span>
                      {isEquipped
                        ? lang === 'vi'
                          ? 'Đang mặc'
                          : 'Equipped'
                        : lang === 'vi'
                          ? 'Mặc thử'
                          : 'Equip'}
                    </span>
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyOrEquip(item.id, item.cost)}
                    className={`inline-flex min-h-10 items-center rounded-xl border-2 px-4 py-1.5 text-xs font-extrabold transition ${
                      canAfford
                        ? 'cursor-pointer border-amber-400 bg-amber-300 text-amber-950 shadow-[0_3px_0_#D97706] hover:bg-amber-400'
                        : 'cursor-not-allowed border-amber-300 bg-amber-200/80 text-amber-900/75 shadow-[0_3px_0_#E5C07B]'
                    }`}
                  >
                    {lang === 'vi' ? `Mua · ${item.cost}` : `Buy · ${item.cost}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-10 cursor-not-allowed items-center rounded-xl border-2 border-amber-300 bg-amber-200/80 px-4 py-1.5 text-xs font-extrabold text-amber-900/75 shadow-[0_3px_0_#E5C07B]"
                  >
                    {lang === 'vi' ? `Chưa mở · ${item.cost}` : `Locked · ${item.cost}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

export const SettingsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  voiceEnabled: boolean;
  onToggleVoice: (v: boolean) => void;
  sfxEnabled: boolean;
  onToggleSfx: (v: boolean) => void;
}> = ({
  open,
  onClose,
  lang,
  onChangeLang,
  voiceEnabled,
  onToggleVoice,
  sfxEnabled,
  onToggleSfx,
}) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={lang === 'vi' ? 'Cài đặt' : 'Settings'}
      closeLabel={lang === 'vi' ? 'Đóng Cài đặt' : 'Close Settings'}
      maxWidthClass="w-[min(94vw,30rem)]"
    >
      <div className="grid gap-4">
        <div
          role="group"
          aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
          className="flex w-fit gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5"
        >
          <button
            type="button"
            lang="en"
            aria-pressed={lang === 'en'}
            onClick={() => onChangeLang('en')}
            className={`min-h-10 cursor-pointer rounded-lg px-3 text-sm font-bold ${
              lang === 'en' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            lang="vi"
            aria-pressed={lang === 'vi'}
            onClick={() => onChangeLang('vi')}
            className={`min-h-10 cursor-pointer rounded-lg px-3 text-sm font-bold ${
              lang === 'vi' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Tiếng Việt
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-amber-200 bg-white px-4 py-3 font-bold text-slate-900">
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={(e) => onToggleVoice(e.target.checked)}
            className="size-4 accent-sky-700"
          />
          <span>{lang === 'vi' ? 'Giọng đọc Anh Joy' : 'Joy Voice Narration'}</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-amber-200 bg-white px-4 py-3 font-bold text-slate-900">
          <input
            type="checkbox"
            checked={sfxEnabled}
            onChange={(e) => onToggleSfx(e.target.checked)}
            className="size-4 accent-sky-700"
          />
          <span>{lang === 'vi' ? 'Hiệu ứng âm thanh' : 'Sound Effects'}</span>
        </label>

        <p className="text-sm font-semibold text-slate-600">
          {lang === 'vi' ? 'Phiên bản 0.1.0' : 'Version 0.1.0'}
        </p>
      </div>
    </ModalShell>
  );
};

export const ExitConfirmModal: React.FC<{
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  lang: Language;
}> = ({ open, onCancel, onConfirm, lang }) => {
  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      title={lang === 'vi' ? 'Thoát màn chơi này?' : 'Leave this session?'}
      closeLabel={lang === 'vi' ? 'Ở lại màn chơi' : 'Stay'}
      maxWidthClass="w-[min(94vw,26rem)]"
    >
      <p className="mb-5 font-semibold text-slate-700">
        {lang === 'vi'
          ? 'Em có chắc muốn quay lại danh sách chọn nhiệm vụ không?'
          : 'Are you sure you want to return to the mission list?'}
      </p>
      <div className="flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-extrabold text-slate-800 shadow-[0_3px_0_#CBD5E1] hover:bg-slate-50"
        >
          {lang === 'vi' ? 'Ở lại' : 'Stay'}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="cursor-pointer rounded-xl border-2 border-orange-600 bg-orange-500 px-4 py-2 text-sm font-extrabold text-white shadow-[0_3px_0_#C2410C] hover:bg-orange-400"
        >
          {lang === 'vi' ? 'Thoát màn' : 'Leave'}
        </button>
      </div>
    </ModalShell>
  );
};
