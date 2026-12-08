"use client";

import { useState, type FormEvent } from "react";
import { useLibrary } from "@/app/library-provider";
import styles from "./log-watch-form.module.css";

export default function LogWatchForm({
  filmId,
  idPrefix,
  onSaved,
}: {
  filmId: string;
  idPrefix: string;
  onSaved?: () => void;
}) {
  const { isLoaded, logWatch } = useLibrary();
  const [watchedOn, setWatchedOn] = useState("");
  const [rating, setRating] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [notice, setNotice] = useState("");
  const fieldPrefix = `${idPrefix}-${filmId}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!watchedOn) {
      return;
    }

    logWatch(
      filmId,
      watchedOn,
      rating === "" ? null : Number(rating),
      reviewText.trim(),
    );
    setWatchedOn("");
    setRating("");
    setReviewText("");
    setNotice("Watch added to your Journal.");
    onSaved?.();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor={`${fieldPrefix}-watched-on`}>Date watched</label>
        <input
          id={`${fieldPrefix}-watched-on`}
          type="date"
          required
          value={watchedOn}
          onChange={(event) => setWatchedOn(event.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${fieldPrefix}-watch-rating`}>Rating (optional)</label>
        <select
          id={`${fieldPrefix}-watch-rating`}
          value={rating}
          onChange={(event) => setRating(event.target.value)}
        >
          <option value="">No rating</option>
          {Array.from({ length: 10 }, (_, index) => (index + 1) / 2).map(
            (value) => (
              <option key={value} value={value}>
                {value} / 5
              </option>
            ),
          )}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${fieldPrefix}-watch-review`}>
          Review (optional)
        </label>
        <textarea
          id={`${fieldPrefix}-watch-review`}
          value={reviewText}
          onChange={(event) => setReviewText(event.target.value)}
          rows={3}
        />
      </div>
      <div className={styles.formFooter}>
        <button
          className={styles.submitButton}
          type="submit"
          disabled={!isLoaded || !watchedOn}
        >
          Log watch
        </button>
        {notice && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}
      </div>
    </form>
  );
}
