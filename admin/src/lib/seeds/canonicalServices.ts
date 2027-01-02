import { type CanonicalService } from "./canonicalServicesTypes";
import { CANONICAL_SERVICES_PART1 } from "./canonicalServicesPart1";
import { CANONICAL_SERVICES_PART2 } from "./canonicalServicesPart2";

export type { CanonicalService };
export const CANONICAL_SERVICES: CanonicalService[] = [...CANONICAL_SERVICES_PART1, ...CANONICAL_SERVICES_PART2];
export const CANONICAL_SERVICE_SLUGS = CANONICAL_SERVICES.map(s => s.slug);
