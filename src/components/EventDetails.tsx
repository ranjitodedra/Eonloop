import { parseHttpUrl } from "@/lib/urls/httpUrl";
import type { TimelineEvent } from "@/types/timeline";

export function EventDetails({
  event,
  relatedTitles,
}: {
  event: TimelineEvent;
  relatedTitles: string[];
}) {
  const eventUrl = parseHttpUrl(event.url);
  const sourceUrls = (event.sourceUrls ?? []).filter((url) => parseHttpUrl(url));

  return (
    <div className="mt-3 max-w-xl font-sans text-sm leading-6 text-[#4a4744]">
      <p>{event.description}</p>
      {event.people && event.people.length > 0 ? (
        <p className="mt-2 text-xs text-[#8a8680]">People: {event.people.join(", ")}</p>
      ) : null}
      {relatedTitles.length > 0 ? (
        <p className="mt-1 text-xs text-[#8a8680]">Related: {relatedTitles.join(", ")}</p>
      ) : null}
      {eventUrl || sourceUrls.length > 0 ? (
        <p className="mt-1 text-xs">
          {eventUrl ? (
            <a href={eventUrl} target="_blank" rel="noopener noreferrer" className="mr-2 underline">
              Article or video
            </a>
          ) : null}
          {sourceUrls.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="mr-2 underline">
              Source
            </a>
          ))}
        </p>
      ) : null}
    </div>
  );
}