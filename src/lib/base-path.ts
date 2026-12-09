export function getBasePath() {
  return process.env.NEXT_PUBLIC_BASE_PATH ?? "/academyx";
}

export function publicAssetPath(path: string) {
  return `${getBasePath()}${path.startsWith("/") ? path : `/${path}`}`;
}
