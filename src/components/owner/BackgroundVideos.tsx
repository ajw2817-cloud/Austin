import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Film, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { SCENES, type SceneId } from '@/data/scenes';
import { checkVideoFile, fetchSceneVideos, removeSceneVideo, uploadSceneVideo, type SceneVideos } from '@/lib/siteContent';

function SceneSlot({ scene, url, path, onChanged }: { scene: (typeof SCENES)[number]; url?: string; path?: string; onChanged: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.preview); }, [pending]);

  const pick = (file?: File) => {
    if (!file) return;
    const invalid = checkVideoFile(file);
    if (invalid) return setMsg({ ok: false, text: invalid });
    setMsg(null);
    setPending({ file, preview: URL.createObjectURL(file) });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    pick(e.dataTransfer.files[0]);
  };

  const publish = async () => {
    if (!pending) return;
    setBusy(true);
    const err = await uploadSceneVideo(scene.id, pending.file, path);
    if (!err) await onChanged();
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setPending(null);
    setMsg({ ok: true, text: 'Live on your site.' });
  };

  const remove = async () => {
    if (!path) return;
    setBusy(true);
    const err = await removeSceneVideo(scene.id, path);
    if (!err) await onChanged();
    setBusy(false);
    setMsg(err ? { ok: false, text: err } : { ok: true, text: 'Video removed. The photo is showing again.' });
  };

  const showing = pending?.preview ?? url;

  return (
    <li className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] text-ivory">{scene.label}</p>
          <p className="text-[13px] text-mist">{scene.usedOn}</p>
        </div>
        <span className={`chip shrink-0 !min-h-0 !py-1 text-[11px] ${url ? '!border-emerald-300/50 text-emerald-300' : ''}`}>{url ? 'Video live' : 'Photo'}</span>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`relative mt-3 aspect-video overflow-hidden rounded-xl border transition-colors ${drag ? 'border-champagne-300' : 'border-champagne-300/15'}`}
      >
        {showing ? (
          <video key={showing} src={showing} poster={scene.image} className="h-full w-full object-cover" autoPlay muted loop playsInline />
        ) : (
          <img src={scene.image} alt="" className="h-full w-full object-cover opacity-70" />
        )}
        {!showing && (
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/50 text-ivory transition-colors hover:bg-ink/40">
            <UploadCloud className="h-6 w-6 text-champagne-300" strokeWidth={1.5} />
            <span className="font-label text-[12px] uppercase tracking-[0.18em]">Drop or choose a video</span>
          </button>
        )}
        {pending && <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-1 font-label text-[11px] uppercase tracking-[0.16em] text-champagne-300">Preview, not live yet</span>}
      </div>

      <input ref={input} type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => { pick(e.target.files?.[0]); e.target.value = ''; }} />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {pending ? (
          <>
            <button type="button" onClick={publish} disabled={busy} className="btn-primary !min-h-[40px] !px-4">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Publish video</button>
            <button type="button" onClick={() => setPending(null)} disabled={busy} className="btn-ghost !min-h-[40px] !px-4">Cancel</button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="btn-ghost !min-h-[40px] !px-4"><Film className="h-4 w-4" /> {url ? 'Replace' : 'Choose video'}</button>
            {url && (
              <button type="button" onClick={remove} disabled={busy} className="inline-flex min-h-[40px] items-center gap-2 px-3 text-[14px] text-danger-300 hover:text-danger-500">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Remove
              </button>
            )}
          </>
        )}
      </div>
      {msg && <p role="status" className={`mt-2 text-[13px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}
    </li>
  );
}

export default function BackgroundVideos() {
  const [videos, setVideos] = useState<{ urls: SceneVideos; paths: SceneVideos } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const load = async () => {
    setLoadFailed(false);
    const v = await fetchSceneVideos();
    if (v) setVideos(v);
    else setLoadFailed(true);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <p className="text-[14px] leading-[1.5] text-mist">
        Upload a short, silent, looping clip for any scene. MP4 or WebM, up to 50 MB. A 10 to 20 second clip at 1080p works best. Visitors who turn off motion still see the photo.
      </p>
      {loadFailed ? (
        <p role="alert" className="mt-6 text-[14px] text-danger-300">
          We could not load your current backgrounds, so uploads are paused.{' '}
          <button type="button" onClick={load} className="underline">Try again</button>
        </p>
      ) : videos === null ? (
        <p className="mt-6 flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading backgrounds…</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {SCENES.map((s) => (
            <SceneSlot key={s.id} scene={s} url={videos.urls[s.id as SceneId]} path={videos.paths[s.id as SceneId]} onChanged={load} />
          ))}
        </ul>
      )}
    </div>
  );
}
