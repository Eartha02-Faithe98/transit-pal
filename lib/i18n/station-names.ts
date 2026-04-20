/**
 * 站名多語處理（SDD §10.3）
 * - 日文 → 繁中：漢字保留，假名查表
 * - 簡中 → 繁中：OpenCC 轉換 + 人工校對
 *
 * TODO(M2/M3): 實作
 */

import type { MultilingualName } from "@/lib/providers/types";

export function preferredName(
  names: MultilingualName,
  _locale: "zh-TW" = "zh-TW",
): string {
  return names.zh_TW;
}

export function displayWithOriginal(names: MultilingualName): string {
  const original = names.ja ?? names.zh_CN ?? names.en;
  return original && original !== names.zh_TW ? `${names.zh_TW} (${original})` : names.zh_TW;
}
