"use client";

import { useState } from "react";

export function EventThumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt=""
      className="timeline-event-image"
      onError={() => setFailed(true)}
    />
  );
}
