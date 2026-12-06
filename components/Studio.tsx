'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { autoSubject, emptyEntry, entrySchema, hasContent, sampleEntry, type Entry } from '@/lib/entry';
import { readJSON, writeJSON } from '@/lib/storage';
import { MONTHS, parseISO, todayISO } from '@/lib/utils';
import { Header } from './Header';
import { EntryForm } from './editor/EntryForm';
import { TemplatePicker } from './editor/TemplatePicker';
import { PhotoUploader } from './editor/PhotoUploader';
import { StampMaker } from './editor/StampMaker';
import { SignOffPanel, type Icon } from './editor/SignOffPanel';
import { LetterPreview } from './preview/LetterPreview';
import { DeliveryPanel } from './preview/DeliveryPanel';
import { ingestPhotos, MAX_PHOTOS } from '@/lib/image';
import { useRendered } from '@/lib/useRendered';

const KEY = 'pigeon-post:v3';
const ICON_KEY = 'pigeon-post:icons';
const SOUND_KEY = 'pigeon-post:sound';

type Persisted = Omit<Entry, 'photos'> & { subjectTouched?: boolean; iconId?: string };

export function Studio() {
  const [entry, setEntry] = useState<Entry>(() => emptyEntry());
  const [subjectTouched, setSubjectTouched] = useState(false);
  const [icons, setIcons] = useState<Icon[]>([]);
  const [iconId, setIconId] = useState('');
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState('');
  const [status, setStatus] = useState('');
  const [soundOn, setSoundOn] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);
  const [stampOpen, setStampOpen] = useState(false);
  const [stampSrc, setStampSrc] = useState<{ url: string; n: number } | null>(null);
  const statusT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const photosRef = useRef(entry.photos);
  photosRef.current = entry.photos;

  const say = useCallback((m: string) => {
    setStatus(m);
    clearTimeout(statusT.current);
    statusT.current = setTimeout(() => setStatus(''), 12000);
  }, []);

  // Load the draft after mount (keeps SSR markup stable).
  useEffect(() => {
    const raw = readJSON<Persisted>(KEY);
    const ic = readJSON<Icon[]>(ICON_KEY);
    const list = Array.isArray(ic) ? ic.filter((i) => i && i.id && i.url) : [];
    setIcons(list);
    if (raw && typeof raw === 'object') {
      const parsed = entrySchema.safeParse({ ...raw, photos: [] });
      if (parsed.success) {
        const picked = list.find((i) => i.id === raw.iconId);
        setEntry({ ...parsed.data, signoff: { ...parsed.data.signoff, image: picked?.url ?? '' } });
        setSubjectTouched(!!raw.subjectTouched);
        setIconId(picked?.id ?? '');
      }
    }
    setSoundOn(readJSON<boolean>(SOUND_KEY) === true);
    setReady(true);
  }, []);

  // Autosave (photos are memory-only; icons are saved separately).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const { photos: _p, ...rest } = entry;
      const ok = writeJSON(KEY, { ...rest, signoff: { ...rest.signoff, image: '' }, subjectTouched, iconId } satisfies Persisted);
      setSaved(ok ? 'Draft kept on this device (photos are not)' : '');
    }, 400);
    return () => clearTimeout(t);
  }, [entry, subjectTouched, iconId, ready]);

  const patch = useCallback((p: Partial<Entry>) => setEntry((e) => ({ ...e, ...p })), []);
  const filled = hasContent(entry);
  const auto = autoSubject(entry);
  const subject = subjectTouched ? entry.subject : auto;
  const shown = useMemo(() => (filled ? entry : sampleEntry(entry)), [entry, filled]);

  const rendered = useRendered(shown);

  const pickIcon = (id: string, list = icons) => {
    setIconId(id);
    patch({ signoff: { ...entry.signoff, image: list.find((i) => i.id === id)?.url ?? '' } });
  };

  const pastePhotos = useCallback(async (files: File[]) => {
    say('Resizing…');
    const res = await ingestPhotos(files, photosRef.current, MAX_PHOTOS);
    patch({ photos: res.photos });
    setPhotosOpen(true);
    if (res.message) say(res.message);
  }, [patch, say]);

  return (
    <div className="shell">
      <Header soundOn={soundOn} onSound={(v) => { setSoundOn(v); writeJSON(SOUND_KEY, v); }} />
      <main className="grid">
        <div className="notebook">
          <EntryForm
            entry={entry}
            onChange={patch}
            onPastePhotos={pastePhotos}
            savedNote={saved}
            onNewEntry={() => {
              setEntry((e) => ({ ...emptyEntry(), tpl: e.tpl, to: e.to, stamp: e.stamp, stampLand: e.stampLand, signoff: e.signoff, date: todayISO() }));
              setSubjectTouched(false);
              say('Cleared. Your stamp and sign-off icon are kept. A fresh page is ready.');
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            <TemplatePicker entry={entry} onChange={patch} />
            <PhotoUploader photos={entry.photos} open={photosOpen} onOpenChange={setPhotosOpen} onChange={(photos) => patch({ photos })} onMakeStamp={(url) => { setStampOpen(true); setStampSrc({ url, n: Date.now() }); }} say={say} />
            <StampMaker
              stamp={entry.stamp}
              stampLand={entry.stampLand}
              open={stampOpen}
              onOpenChange={setStampOpen}
              sourceUrl={stampSrc}
              postmark={{ day: `${parseISO(entry.date).getDate()} ${MONTHS[parseISO(entry.date).getMonth()]}`, year: String(parseISO(entry.date).getFullYear()), place: entry.loc.trim().split(',')[0] }}
              onUse={(stamp, stampLand) => patch({ stamp, stampLand })}
              onRemove={() => patch({ stamp: '', stampLand: false })}
              say={say}
            />
            <SignOffPanel
              signoff={entry.signoff}
              tpl={entry.tpl}
              icons={icons}
              iconId={iconId}
              onSignoff={(p) => patch({ signoff: { ...entry.signoff, ...p } })}
              onIcons={(list, pick) => {
                setIcons(list);
                if (!writeJSON(ICON_KEY, list)) say('Icons could not be saved on this device, so they last until you close this page.');
                const id = pick ?? iconId;
                setIconId(list.some((i) => i.id === id) ? id : '');
                patch({ signoff: { ...entry.signoff, image: list.find((i) => i.id === id)?.url ?? '' } });
              }}
              onPick={(id) => pickIcon(id)}
              say={say}
            />
          </div>
        </div>
        <div className="post">
          <LetterPreview
            entry={shown}
            html={rendered?.html ?? null}
            filled={filled}
            subject={subject}
            subjectTouched={subjectTouched}
            onSubject={(s) => { setSubjectTouched(true); patch({ subject: s }); }}
            onResetSubject={() => setSubjectTouched(false)}
            onTo={(to) => patch({ to })}
          />
          <DeliveryPanel entry={entry} rendered={rendered} subject={subject} filled={filled} soundOn={soundOn} say={say} />
          <p className="status" role="status" aria-live="polite">{status}</p>
        </div>
      </main>
    </div>
  );
}
