"use client";

import { useState } from "react";
import Row, { type RowItem } from "./Row";

type Item = RowItem & { topic?: string };

/** Every guide, with topic buttons. The newest one is shown large above the list, so it is listed here only within its topic. */
export default function PostList({ items, topics }: { items: Item[]; topics: string[] }) {
  const [topic, setTopic] = useState("");
  const shown = topic ? items.filter((i) => i.topic === topic) : items.slice(1);

  return (
    <>
      <div className="bl-topics" role="group" aria-label="Filter guides by topic">
        {["", ...topics].map((t) => (
          <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>
            {t || "All guides"}
          </button>
        ))}
      </div>
      <p className="sr" role="status">
        {topic && `${shown.length} guide${shown.length === 1 ? "" : "s"} about ${topic}`}
      </p>
      <ul className="bl-list">
        {shown.map(({ href, note, title, text }) => (
          <li key={href}>
            <Row href={href} note={note} title={title} text={text} />
          </li>
        ))}
      </ul>
    </>
  );
}
