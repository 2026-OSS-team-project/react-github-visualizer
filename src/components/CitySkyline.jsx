import { memo } from 'react';

// Isometric tile: half width and half height of one day's lot
const HALF_W = 10;
const HALF_H = 5;
const FOOTPRINT = 0.85; // the rest of the lot is street
const MAX_HEIGHT = 80;

// One blue ramp per mode (validated): on dark, busier means brighter
const PALETTE = {
  light: { NONE: '#e5e7eb', levels: ['#6da7ec', '#3b87e0', '#2064bd', '#104281'] },
  dark: { NONE: '#374151', levels: ['#3a6ea8', '#4a8fd6', '#72b0f2', '#b3d7fc'] },
};
const LEVELS = ['FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

function colorFor(level, darkMode) {
  const palette = PALETTE[darkMode ? 'dark' : 'light'];
  return palette.levels[LEVELS.indexOf(level)] ?? palette.NONE;
}

// Square root keeps ordinary days visible next to one huge day
const heightFor = (count, max) => (count > 0 ? 6 + Math.sqrt(count / max) * MAX_HEIGHT : 1.5);

const points = (list) => list.map((p) => p.join(',')).join(' ');

// Windows following the slant of each wall
function Windows({ x, y, height, w, h, color }) {
  const floors = Math.floor((height - 4) / 9);
  return Array.from({ length: floors }, (_, floor) => {
    const top = y - height + 5 + floor * 9;
    return [-1, 1].map((side) => {
      // Some spots are left blank; the pattern is fixed so it does not flicker on re-render
      if ((floor * 7 + Math.round(x) + side * 3) % 4 === 0) return null;
      const wx = x + side * w * 0.5;
      const wy = top + h * 0.5;
      return (
        <polygon
          key={`${floor}${side}`}
          fill={color}
          points={points([
            [wx - 1.6, wy - side * -0.8],
            [wx + 1.6, wy + side * -0.8],
            [wx + 1.6, wy + side * -0.8 + 3],
            [wx - 1.6, wy - side * -0.8 + 3],
          ])}
        />
      );
    });
  });
}

const Building = memo(function Building({ day, week, max, darkMode, active, onSelect }) {
  const x = (week - day.weekday) * HALF_W;
  const y = (week + day.weekday) * HALF_H;
  const w = HALF_W * FOOTPRINT;
  const h = HALF_H * FOOTPRINT;
  const height = heightFor(day.count, max);
  const color = colorFor(day.level, darkMode);

  const roof = points([[x, y - h - height], [x + w, y - height], [x, y + h - height], [x - w, y - height]]);
  const leftWall = points([[x - w, y - height], [x, y + h - height], [x, y + h], [x - w, y]]);
  const rightWall = points([[x + w, y - height], [x, y + h - height], [x, y + h], [x + w, y]]);

  return (
    <g
      className="city-building"
      style={{ animationDelay: `${week * 12}ms` }}
      onPointerEnter={() => onSelect(day)}
      onClick={() => onSelect(day)}
    >
      <polygon points={leftWall} fill={color} />
      <polygon points={leftWall} fill="#000" fillOpacity="0.18" />
      <polygon points={rightWall} fill={color} />
      <polygon points={rightWall} fill="#000" fillOpacity="0.34" />
      <polygon points={roof} fill={active ? '#f59e0b' : color} />
      {day.count > 0 && (
        // Pale glass by day, warm light by night
        <Windows x={x} y={y} height={height} w={w} h={h} color={darkMode ? '#fde68a' : '#e0f2fe'} />
      )}
    </g>
  );
});

export function CityLegend({ darkMode }) {
  return (
    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
      <span className="mr-1">Less</span>
      {['NONE', ...LEVELS].map((level) => (
        <span key={level} className="h-3 w-3 rounded-sm" style={{ backgroundColor: colorFor(level, darkMode) }} />
      ))}
      <span className="ml-1">More</span>
    </div>
  );
}

function CitySkyline({ weeks, max, darkMode, selected, onSelect }) {
  const minX = -7 * HALF_W;
  const width = (weeks.length + 7) * HALF_W;
  // Crop the sky to the highest roof that is actually there
  const roofs = weeks.flatMap((week, weekIndex) =>
    week.days.map((day) => (weekIndex + day.weekday) * HALF_H - HALF_H - heightFor(day.count, max)),
  );
  const minY = Math.min(...roofs) - 6;
  const height = (weeks.length + 6) * HALF_H + HALF_H - minY + 4;

  return (
    <svg
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="w-full min-w-[640px]"
      role="img"
      aria-label="Contribution city: one building per day, taller for more contributions"
      onPointerLeave={() => onSelect(null)}
    >
      {/* Week by week, Sunday first: nearer buildings are painted over farther ones */}
      {weeks.map((week, weekIndex) =>
        week.days.map((day) => (
          <Building
            key={day.date}
            day={day}
            week={weekIndex}
            max={max}
            darkMode={darkMode}
            active={selected?.date === day.date}
            onSelect={onSelect}
          />
        )),
      )}
    </svg>
  );
}

export default CitySkyline;
