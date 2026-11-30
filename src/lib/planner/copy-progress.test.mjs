import assert from "node:assert/strict";
import { test } from "node:test";
import { previewCopyProgress } from "./copy-progress.ts";

const curriculum = (id, universityId, entries) => ({
  id,
  university: { id: universityId },
  entries,
});

test("copia desde un electivo al curso obligatorio por courseId", () => {
  const source = curriculum("a", "u", [
    { id: "slot", courseId: null, name: "Electivo" },
  ]);
  const target = curriculum("b", "u", [
    { id: "required", courseId: "c", name: "Curso" },
  ]);
  assert.deepEqual(
    previewCopyProgress(
      source,
      {
        slot: {
          status: "completed",
          period: "2025-1",
          enrollment: 2,
          chosenCourseId: "c",
        },
      },
      target,
      {},
    ).entries.required,
    {
      status: "completed",
      period: "2025-1",
      enrollment: 2,
      chosenCourseId: null,
    },
  );
});

test("conserva avance existente y rechaza otra universidad", () => {
  const a = curriculum("a", "u", [{ id: "one", courseId: "c", name: "Curso" }]);
  const b = curriculum("b", "u", [{ id: "two", courseId: "c", name: "Curso" }]);
  const progress = { one: { status: "failed", period: null, enrollment: 1 } };
  assert.equal(
    previewCopyProgress(a, progress, b, {
      two: { status: "completed", period: null, enrollment: 1 },
    }).skipped.length,
    1,
  );
  assert.equal(
    previewCopyProgress(a, progress, curriculum("c", "other", b.entries), {})
      .courses.length,
    0,
  );
});
