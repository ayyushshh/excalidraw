export { cn } from "cn"

export function setCookie(name: string, value: string, maxAgeInSeconds: number = 3600, path: string = "/") {
  if (typeof document !== "undefined") {
    document.cookie = `${name}=${value}; path=${path}; max-age=${maxAgeInSeconds};`;
  }
}

export function getCookie(name: string): string {
  if (typeof document === "undefined") return ""
  const cookies = document.cookie.split(";")
  for (const item of cookies) {
    const trimmed = item.trim()
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.substring(name.length + 1)
    }
  }
  return ""
}

export function deleteCookie(name: string) {
  if (typeof document !== "undefined") {
    document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT;`;
  }
}
