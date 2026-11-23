import { FILM_GRAIN_DATA_URI } from '../data/boothPresets';

export function FilterOverlay({ filter }) {
  if (!filter) return null;

  return (
    <>
      {filter.overlayBackground && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: filter.overlayBackground,
            mixBlendMode: filter.overlayBlend || 'normal',
          }}
        />
      )}
      {filter.grainOpacity ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: FILM_GRAIN_DATA_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '140px 140px',
            opacity: filter.grainOpacity,
          }}
        />
      ) : null}
    </>
  );
}
