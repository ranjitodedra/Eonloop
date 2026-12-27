import type { TimelineEvent } from "@/types/timeline";

export function EventDetails({
  event,
  relatedTitles,
}: {
  event: TimelineEvent;
  relatedTitles: string[];
}) {
  return (
    <div className="mt-3 max-w-xl font-sans text-sm leading-6 text-[#4a4744]">
      <p>{event.description}</p>
      {event.people && event.people.length > 0 ? (
        <p className="mt-2 text-xs text-[#8a8680]">People: {event.people.join(", ")}</p>
      ) : null}
      {relatedTitles.length > 0 ? (
        <p className="mt-1 text-xs text-[#8a8680]">Related: {relatedTitles.join(", ")}</p>
      ) : null}
      {event.sourceUrls && event.sourceUrls.length > 0 ? (
        <p className="mt-1 text-xs">
          {event.sourceUrls.map((url) => (
            <a key={url} href={url} className="mr-2 underline">
              Source
            </a>
          ))}
        </p>
      ) : null}
    </div>
  );
}