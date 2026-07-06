// design-system.md §10.5.
type AvatarSize = "sm" | "comment" | "header" | "profile";

export interface AvatarProps {
  initials: string;
  photoUrl?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeClass: Record<AvatarSize, string> = {
  sm: "size-6 text-[10px]",
  comment: "size-8 text-xs",
  header: "size-10 text-sm",
  profile: "size-16 text-lg",
};

export function Avatar({ initials, photoUrl, size = "header", className = "" }: AvatarProps) {
  return (
    <div
      className={`rounded-pill bg-accent-soft text-accent-ink font-display font-semibold
        grid place-items-center overflow-hidden flex-shrink-0 ${sizeClass[size]} ${className}`}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" className="size-full object-cover" />
      ) : (
        initials.toUpperCase()
      )}
    </div>
  );
}
