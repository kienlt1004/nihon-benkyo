export interface GeneratedMcqQuestion<T> {
  item: T;
  options: string[];
  correctIndex: number;
}

/**
 * Pure helper to generate multiple-choice questions from any study item pool.
 */
export function buildMultipleChoiceQuestions<T>(
  pool: readonly T[],
  options: {
    getId: (item: T) => string;
    getAnswer: (item: T) => string | undefined;
    distractorPool?: readonly T[];
    limit?: number;
    minPoolSize?: number;
  }
): GeneratedMcqQuestion<T>[] {
  const minSize = options.minPoolSize ?? 4;
  const limit = options.limit ?? 15;
  const validPool = pool.filter((item) => {
    const val = options.getAnswer(item);
    return typeof val === "string" && val.trim().length > 0;
  });

  if (validPool.length < minSize) {
    return [];
  }

  const candidatePool = (options.distractorPool ?? validPool).filter((item) => {
    const val = options.getAnswer(item);
    return typeof val === "string" && val.trim().length > 0;
  });

  const shuffled = [...validPool].sort(() => Math.random() - 0.5).slice(0, limit);

  return shuffled.map((target) => {
    const targetVal = options.getAnswer(target)!;
    const targetId = options.getId(target);
    const distractors: string[] = [];
    let attempts = 0;

    while (distractors.length < 3 && attempts < 100 && candidatePool.length > 0) {
      attempts++;
      const cand = candidatePool[Math.floor(Math.random() * candidatePool.length)];
      const val = options.getAnswer(cand);
      if (
        val &&
        options.getId(cand) !== targetId &&
        val !== targetVal &&
        !distractors.includes(val)
      ) {
        distractors.push(val);
      }
    }

    const choices = [targetVal, ...distractors].sort(() => Math.random() - 0.5);
    return {
      item: target,
      options: choices,
      correctIndex: choices.indexOf(targetVal),
    };
  });
}
