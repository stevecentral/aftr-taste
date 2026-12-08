"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { films } from "@/data/films";
import type { FilmList } from "@/data/library";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

export default function ListsContent() {
  const { createFilmList, deleteFilmList, isLoaded, lists, renameFilmList } =
    useLibrary();
  const [newListName, setNewListName] = useState("");
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [notice, setNotice] = useState("");

  function hasDuplicateName(name: string, exceptListId?: string) {
    const normalizedName = name.trim().toLocaleLowerCase();
    return lists.some(
      (list) =>
        list.id !== exceptListId &&
        list.name.trim().toLocaleLowerCase() === normalizedName,
    );
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newListName.trim();
    if (!name || hasDuplicateName(name)) {
      setNotice(name ? "A list with that name already exists." : "");
      return;
    }

    createFilmList(name);
    setNewListName("");
    setNotice("List created.");
  }

  function handleRename(event: FormEvent<HTMLFormElement>, list: FilmList) {
    event.preventDefault();
    const name = editName.trim();
    if (!name || hasDuplicateName(name, list.id)) {
      setNotice(name ? "A list with that name already exists." : "");
      return;
    }

    renameFilmList(list.id, name);
    setEditingListId(null);
    setNotice("List renamed.");
  }

  function startRename(list: FilmList) {
    setEditingListId(list.id);
    setEditName(list.name);
    setNotice("");
  }

  function handleDelete(list: FilmList) {
    deleteFilmList(list.id);
    if (editingListId === list.id) {
      setEditingListId(null);
    }
    setNotice(`“${list.name}” deleted.`);
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Lists</h1>
        <p className={styles.description}>
          Make collections from the films you want to keep together.
        </p>
      </header>

      <form className={styles.createForm} onSubmit={handleCreate}>
        <label className={styles.fieldLabel} htmlFor="new-list-name">
          New list
        </label>
        <div className={styles.createFields}>
          <input
            id="new-list-name"
            className={styles.textField}
            type="text"
            required
            maxLength={60}
            value={newListName}
            onChange={(event) => setNewListName(event.target.value)}
            placeholder="e.g. Sunday double features"
          />
          <button
            className={styles.primaryButton}
            type="submit"
            disabled={!isLoaded || !newListName.trim()}
          >
            Create list
          </button>
        </div>
      </form>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      {!isLoaded ? (
        <p className={styles.status} role="status">
          Loading your lists…
        </p>
      ) : lists.length > 0 ? (
        <ul className={styles.listGrid}>
          {lists.map((list) => {
            const listFilms = list.filmIds
              .map((filmId) => films.find((film) => film.id === filmId))
              .filter((film) => film !== undefined);
            return (
              <li key={list.id}>
                <article className={styles.listCard}>
                  <header className={styles.listHeader}>
                    {editingListId === list.id ? (
                      <form
                        className={styles.renameForm}
                        onSubmit={(event) => handleRename(event, list)}
                      >
                        <label
                          className={styles.fieldLabel}
                          htmlFor={`rename-${list.id}`}
                        >
                          Rename list
                        </label>
                        <input
                          id={`rename-${list.id}`}
                          className={styles.textField}
                          type="text"
                          required
                          maxLength={60}
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                        />
                        <div className={styles.actions}>
                          <button
                            className={styles.primaryButton}
                            type="submit"
                            disabled={!isLoaded || !editName.trim()}
                          >
                            Save name
                          </button>
                          <button
                            className={styles.secondaryButton}
                            type="button"
                            onClick={() => setEditingListId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div>
                          <h2 className={styles.listTitle}>{list.name}</h2>
                          <p className={styles.listCount}>
                            {listFilms.length}{" "}
                            {listFilms.length === 1 ? "film" : "films"}
                          </p>
                        </div>
                        <div className={styles.actions}>
                          <button
                            className={styles.secondaryButton}
                            type="button"
                            disabled={!isLoaded}
                            onClick={() => startRename(list)}
                          >
                            Rename
                          </button>
                          <button
                            className={styles.secondaryButton}
                            type="button"
                            disabled={!isLoaded}
                            onClick={() => handleDelete(list)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </header>
                  {listFilms.length > 0 ? (
                    <ul className={styles.filmList}>
                      {listFilms.map((film) => (
                        <li key={film.id}>
                          <Link href={`/films/${film.id}`}>
                            {film.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.emptyList}>
                      No films yet. Add films from their detail pages.
                    </p>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <section className={styles.emptyState}>
          <h2>Your lists are empty</h2>
          <p>
            Create a list, then add films from their detail pages.
          </p>
          <Link className={styles.textLink} href="/films">
            Browse films
          </Link>
        </section>
      )}
    </main>
  );
}
