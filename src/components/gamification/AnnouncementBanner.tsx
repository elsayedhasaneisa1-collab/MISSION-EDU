import { getAnnouncement } from "@/db/points";

/** شريط إعلان يتحكم فيه المالك من لوحة الإدارة */
export async function AnnouncementBanner() {
  let announcement;
  try {
    announcement = await getAnnouncement();
  } catch {
    return null;
  }
  if (!announcement.active) return null;

  return (
    <div role="status" className="w-full border-b-[3px] border-ink bg-tangerine">
      <p className="mx-auto max-w-[1240px] px-4 py-2.5 text-center text-[13.5px] font-extrabold leading-relaxed text-ink sm:px-6">
        {announcement.text}
      </p>
    </div>
  );
}

export default AnnouncementBanner;
