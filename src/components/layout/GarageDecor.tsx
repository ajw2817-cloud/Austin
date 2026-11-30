import type { CSSProperties } from 'react';
import type { HolidayId } from '@/data/holidays';
import HolidayLights, { CornerWeb } from './HolidayLights';

interface Piece {
  src: string;
  ratio: number;
  height: string;
  glow: string;
  crop?: { size: string; position: string };
}

const PIECES: Record<HolidayId, Piece> = {
  christmas: {
    src: '/scenes/decor-christmas-tree.webp',
    ratio: 479 / 784,
    height: 'clamp(150px, 26vh, 300px)',
    glow: 'rgba(227,207,162,0.22)',
    crop: { size: '300% 100%', position: '50% 0' },
  },
  halloween: {
    src: '/scenes/decor-halloween-pumpkins.webp',
    ratio: 597 / 575,
    height: 'clamp(84px, 13vh, 150px)',
    glow: 'rgba(226,174,108,0.2)',
  },
  thanksgiving: {
    src: '/scenes/decor-thanksgiving-harvest.webp',
    ratio: 1145 / 650,
    height: 'clamp(70px, 11vh, 125px)',
    glow: 'rgba(221,180,126,0.2)',
  },
  easter: {
    src: '/scenes/decor-easter-planter.webp',
    ratio: 1139 / 748,
    height: 'clamp(74px, 12vh, 135px)',
    glow: 'rgba(232,205,190,0.16)',
  },
};

function FloorPiece({ piece }: { piece: Piece }) {
  const art: CSSProperties = {
    height: piece.height,
    aspectRatio: String(piece.ratio),
    backgroundImage: `url(${piece.src})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: piece.crop?.size ?? 'contain',
    backgroundPosition: piece.crop?.position ?? 'center bottom',
  };
  return (
    <div className="garage-piece absolute bottom-[47%] left-[23%] hidden -translate-x-1/2 md:block">
      <div
        className="garage-piece-glow absolute -inset-x-1/2 -top-[20%] bottom-0 rounded-full blur-2xl"
        style={{ background: `radial-gradient(closest-side, ${piece.glow}, transparent)` }}
      />
      <div className="absolute -bottom-[3%] left-1/2 h-[8%] w-[115%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-md" />
      <div className="relative brightness-[0.82] contrast-[1.04] saturate-[0.92]" style={art} />
      <div
        className="absolute left-0 top-full -scale-y-100 opacity-[0.16] blur-[1.5px] brightness-75 [mask-image:linear-gradient(to_top,black,transparent_45%)]"
        style={art}
      />
    </div>
  );
}

export default function GarageDecor({ holiday }: { holiday: HolidayId }) {
  return (
    <div aria-hidden className="garage-decor absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[45%] bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,var(--holiday-glow),transparent_70%)] opacity-60" />
      <HolidayLights
        holiday={holiday}
        segments={10}
        seg={260}
        sag={34}
        size={1.8}
        className="absolute left-1/2 top-[13%] -translate-x-1/2 opacity-90"
      />
      <HolidayLights
        holiday={holiday}
        segments={14}
        seg={180}
        sag={22}
        size={1.2}
        className="absolute left-1/2 top-[22%] -translate-x-1/2 opacity-50 blur-[0.6px]"
      />
      <FloorPiece piece={PIECES[holiday]} />
      {holiday === 'halloween' && (
        <>
          <CornerWeb className="!top-[76px] h-40 w-40 opacity-25 sm:h-56 sm:w-56" />
          <CornerWeb flip className="!top-[76px] h-40 w-40 opacity-25 sm:h-56 sm:w-56" />
        </>
      )}
    </div>
  );
}
