import type { CityId, CityProvider } from "./types";
import { shanghaiProvider } from "./shanghai";
import { tokyoProvider } from "./tokyo";

export function getProvider(city: CityId): CityProvider {
  switch (city) {
    case "tokyo":
      return tokyoProvider;
    case "shanghai":
      return shanghaiProvider;
  }
}

export type { CityProvider } from "./types";
