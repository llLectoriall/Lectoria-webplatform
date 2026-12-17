import { AVATAR_COLORS } from '@/domain/avatar';

export function Avatar({ name, color, size = 56 }: { name: string; color?: string; size?: number }) {
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2.6,
        fontSize: size * 0.45,
        background: color ?? AVATAR_COLORS[0],
      }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
