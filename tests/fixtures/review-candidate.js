import { readFileSync } from "node:fs";

const [original] = JSON.parse(readFileSync(new URL("./content-ingestion/question-fixtures.json", import.meta.url), "utf8"));
export const draft = {
  ...original, id: "ab-jamb-fixture-01", sourceId: original.provenance.sourceId,
  publicationStatus: "needs-review", rightsStatus: "unknown", contentRights: "review-required",
  provenance: { ...original.provenance, lastReviewedAt: null },
};
