import { initialsOf } from "../lib/domain/boardModel";

/**
 * A person's photo, or their initials when they have not added one. The photo
 * carries the person's name; the initials stand in for it and are marked
 * decorative, because a two-letter monogram reads badly out loud.
 */
export function Avatar({
  name,
  photo,
  size,
  className = "",
}: {
  name: string;
  photo?: string;
  size?: "md" | "lg" | "xl";
  className?: string;
}) {
  const cls = ["avatar", size ? `avatar--${size}` : "", className].filter(Boolean).join(" ");
  return (
    <span className={cls}>
      {photo ? (
        <img src={photo} alt={name} loading="lazy" />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
    </span>
  );
}
