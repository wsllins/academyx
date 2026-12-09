import { publicAssetPath } from "../lib/base-path";

export function BrandLogo({
  alt = "AcademyX",
  className = "",
  markOnly = false,
  wrapperClassName = "",
}: {
  alt?: string;
  className?: string;
  markOnly?: boolean;
  wrapperClassName?: string;
}) {
  return (
    <span className={`brand-logo${markOnly ? " brand-logo-mark" : ""} ${wrapperClassName}`}>
      <img
        className={`brand-logo-light ${className}`}
        src={publicAssetPath("/logo.svg")}
        alt={alt}
      />
      <img
        className={`brand-logo-dark ${className}`}
        src={publicAssetPath("/logo-dark.svg")}
        alt=""
        aria-hidden="true"
      />
    </span>
  );
}
