import { publicAssetPath } from "../lib/base-path";

export function BrandLogo({
  alt = "AcademyX",
  className = "",
}: {
  alt?: string;
  className?: string;
}) {
  return (
    <span className="brand-logo">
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
