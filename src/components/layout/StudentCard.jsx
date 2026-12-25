import { useState } from 'react';
import { useChemStore } from '../../store/useChemStore';
import { rankOf } from '../../lib/ranks';
import { tone } from '../../lib/sound';
import { cx } from '../../lib/utils';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

export const AVATARS = ['H', 'Li', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'Cl', 'K', 'Ca', 'Zn'];

export function Avatar({ symbol, size = 56 }) {
  return (
    <div
      className="rounded-[16px] grid place-items-center font-mono font-extrabold shrink-0 text-[#1E1302] bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-[#FDE68A] shadow-[0_6px_16px_rgba(245,158,11,.25)]"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      dir="ltr"
    >
      {symbol}
    </div>
  );
}

export function RankBar({ pct }) {
  return (
    <div className="h-2 bg-elev rounded-full overflow-hidden mt-1.5">
      <i
        className="block h-full bg-gradient-to-l from-amber-300 to-emerald-500 transition-[width] duration-500 rounded-full"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function ProfileForm({ name, team, avatar, setName, setTeam, setAvatar, error }) {
  return (
    <>
      <label className="block font-bold mt-2.5 mb-1.5 text-[.88rem] text-ink2" htmlFor="sc-name">
        اسمك الثلاثي والشعبة
      </label>
      <input
        id="sc-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="مثال: أحمد محمود – الثامن ب"
        autoComplete="name"
      />
      <label className="block font-bold mt-2.5 mb-1.5 text-[.88rem] text-ink2" htmlFor="sc-team">
        فريقك (اسم عنصر)
      </label>
      <input
        id="sc-team"
        type="text"
        value={team}
        onChange={(e) => setTeam(e.target.value)}
        placeholder="مثال: فريق الكالسيوم"
      />
      <span className="block font-bold mt-2.5 mb-1.5 text-[.88rem] text-ink2">اختر ذرّتك الشخصية</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="الذرة الشخصية">
        {AVATARS.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={avatar === a}
            onClick={() => {
              setAvatar(a);
              tone('tap');
            }}
            dir="ltr"
            className={cx(
              'w-11 h-11 rounded-[12px] font-mono font-bold border-[1.5px] transition-colors',
              avatar === a
                ? 'bg-sig-amber text-[#1E1302] border-sig-amber-light'
                : 'bg-surface2 border-line hover:border-sig-amber-line'
            )}
          >
            {a}
          </button>
        ))}
      </div>
      {error && <div className="fb bad">اكتب اسمك أولاً لتبدأ.</div>}
    </>
  );
}

/**
 * StudentCard
 *  mode="inline": profile summary + collapsible editor (Portal)
 *  mode="prompt": quick 5-second modal shown on any session route when name is missing
 */
export default function StudentCard({ mode = 'inline', open = true, onDone }) {
  const store = useChemStore();
  const [name, setName] = useState(store.name);
  const [team, setTeam] = useState(store.team);
  const [avatar, setAvatar] = useState(store.avatar);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(!store.name);
  const r = rankOf(store.xp);

  const save = () => {
    const n = name.trim();
    if (!n) {
      setError(true);
      tone('bad');
      return false;
    }
    store.setProfile({ name: n, team: team.trim(), avatar });
    setError(false);
    tone('ok');
    return true;
  };

  if (mode === 'prompt') {
    return (
      <Modal open={open} dismissable={false} labelledBy="sc-title">
        <div className="flex items-center gap-3 mb-1">
          <Avatar symbol={avatar} size={48} />
          <div>
            <h3 id="sc-title" className="font-head font-extrabold text-[1.15rem]">
              بطاقة الكيميائي
            </h3>
            <p className="text-ink2 text-[.86rem]">5 ثوانٍ فقط قبل أن نبدأ — تُحفظ على هذا الجهاز.</p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (save()) onDone?.();
          }}
        >
          <ProfileForm {...{ name, team, avatar, setName, setTeam, setAvatar, error }} />
          <Button type="submit" variant="gold" block className="mt-4">
            🚀 ابدأ الحصة
          </Button>
        </form>
      </Modal>
    );
  }

  return (
    <div>
      <div className="flex gap-3.5 items-center">
        <Avatar symbol={store.avatar} />
        <div className="flex-1 min-w-0">
          <b className="font-head text-[1.1rem]">{store.name || 'كيميائي جديد'}</b>
          {store.team && <span className="text-ink2 text-[.86rem]"> — {store.team}</span>}
          <div className="text-ink2 text-[.88rem]">
            {r.name} • ⭐ <span className="tabular-nums">{store.xp}</span> XP
            {r.next && <> • بقي <span className="tabular-nums">{r.toNext}</span> للرتبة التالية</>}
          </div>
          <RankBar pct={r.pct} />
        </div>
      </div>
      {editing ? (
        <form
          className="mt-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (save()) setEditing(false);
          }}
        >
          <ProfileForm {...{ name, team, avatar, setName, setTeam, setAvatar, error }} />
          <Button type="submit" variant="gold" className="mt-3.5" block>
            حفظ البطاقة ✓
          </Button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-3 text-[.86rem] font-bold text-sig-amber-ink hover:underline"
        >
          ✎ تعديل بطاقة الكيميائي
        </button>
      )}
    </div>
  );
}
