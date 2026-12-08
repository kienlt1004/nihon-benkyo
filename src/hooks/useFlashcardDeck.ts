import { useCallback, useEffect, useMemo, useState } from "react";

export function useFlashcardDeck<T>(items: readonly T[]) {
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);

  const orderedIndices = useMemo(() => {
    const indices = items.map((_, idx) => idx);
    if (isShuffled) {
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
    }
    return indices;
  }, [items, isShuffled]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [items, isShuffled]);

  const safeIndex = orderedIndices.length > 0 ? Math.min(cardIndex, orderedIndices.length - 1) : 0;
  const currentItem =
    items.length > 0 && orderedIndices.length > 0
      ? items[orderedIndices[safeIndex] ?? 0]
      : undefined;

  const flip = useCallback(() => setIsFlipped((prev) => !prev), []);

  const next = useCallback(() => {
    setIsFlipped(false);
    setCardIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
  }, [items.length]);

  const prev = useCallback(() => {
    setIsFlipped(false);
    setCardIndex((prev) => (items.length > 0 ? (prev - 1 + items.length) % items.length : 0));
  }, [items.length]);

  const selectIndex = useCallback((idx: number) => {
    setIsFlipped(false);
    setCardIndex(idx);
  }, []);

  const jumpRandom = useCallback(() => {
    if (items.length === 0) return;
    setIsFlipped(false);
    setCardIndex(Math.floor(Math.random() * items.length));
  }, [items.length]);

  return {
    cardIndex: safeIndex,
    currentItem,
    isFlipped,
    setIsFlipped,
    isShuffled,
    setIsShuffled,
    flip,
    next,
    prev,
    selectIndex,
    jumpRandom,
  };
}
