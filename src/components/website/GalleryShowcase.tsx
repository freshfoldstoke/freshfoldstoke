"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useShowcaseSettings } from "@/lib/use-showcase-settings";
import { cn } from "@/lib/utils";

/** Shop photography shown in the showcase (all live in /public). */
const photos = [
  {
    src: "/gallery-1.jpg",
    label: "Our shop front",
    alt: "Fresh Fold shop front in Smallthorne, Stoke-on-Trent",
  },
  {
    src: "/gallery-2.jpg",
    label: "High-capacity washers",
    alt: "High-capacity washing machines inside the Fresh Fold laundrette",
  },
  {
    src: "/gallery-3.jpg",
    label: "Drying & folding",
    alt: "Folding area and dryer wall at Fresh Fold",
  },
];

/** Auto-rotate cadence and the slow Ken-Burns zoom cadence (ms). */
const SHUFFLE_INTERVAL = 5200;
const ZOOM_INTERVAL = 7000;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onStoreChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onStoreChange);
  return () => query.removeEventListener("change", onStoreChange);
}

const getReducedMotionSnapshot = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

const getReducedMotionServerSnapshot = () => false;

/**
 * Homepage photo showcase.
 *
 * One large photo that slowly breathes (zoom) and rotates on a timer, plus the
 * two remaining photos as tappable thumbnails. Both behaviours — and the whole
 * section — can be switched off from Admin → Settings.
 */
export function GalleryShowcase() {
  const { settings } = useShowcaseSettings();
  const [feature, setFeature] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  // Respect the visitor's motion preference (and react if they change it).
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  // Timers for the shuffle + zoom. Both stop as soon as the section is hidden.
  useEffect(() => {
    if (reducedMotion || !settings.visible) return;

    const timers: number[] = [];

    if (settings.shuffle) {
      timers.push(
        window.setInterval(() => {
          setFeature((current) => (current + 1) % photos.length);
        }, SHUFFLE_INTERVAL),
      );
    }

    if (settings.zoom) {
      timers.push(
        window.setInterval(() => {
          setZoomed((current) => !current);
        }, ZOOM_INTERVAL),
      );
    }

    return () => timers.forEach((timer) => window.clearInterval(timer));
  }, [reducedMotion, settings.shuffle, settings.visible, settings.zoom]);

  if (!settings.visible) return null;

  const activePhoto = photos[feature];
  const thumbnails = photos
    .map((photo, index) => ({ photo, index }))
    .filter(({ index }) => index !== feature);

  return (
    <section data-ff-band="showcase" className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Inside the shop"
          title="A proper look around Fresh Fold"
          subtitle="Bright machines, a clean folding area and a team that treats your laundry like their own — here is what to expect when you walk in."
        />

        <div className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-3">
          {/* Large photo: fixed aspect ratio so nothing shifts while it rotates */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-navy/5 ring-1 ring-navy/10 lg:col-span-2 lg:aspect-[16/10]">
            {photos.map((photo, index) => {
              const isActive = index === feature;
              const zoomEnabled = settings.zoom && !reducedMotion;

              return (
                <div
                  key={photo.src}
                  aria-hidden={!isActive}
                  className={cn(
                    "absolute inset-0 transition-opacity ease-out",
                    reducedMotion ? "duration-0" : "duration-1000",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 46rem, 100vw"
                    className={cn(
                      "object-cover transition-transform ease-in-out",
                      zoomEnabled ? "duration-[7000ms]" : "duration-700",
                      isActive && zoomEnabled && zoomed
                        ? "scale-[1.07]"
                        : "scale-100",
                    )}
                  />
                </div>
              );
            })}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-navy/55 to-transparent p-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy shadow-sm">
                <Camera className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                {activePhoto.label}
              </span>

              <span className="flex items-center gap-1.5" aria-hidden="true">
                {photos.map((photo, index) => (
                  <span
                    key={photo.src}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      index === feature ? "w-5 bg-white" : "w-1.5 bg-white/60",
                    )}
                  />
                ))}
              </span>
            </div>
          </div>

          {/* The other two photos stay tappable so visitors can look around */}
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-1 lg:grid-rows-2">
            {thumbnails.map(({ photo, index }) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => {
                  setFeature(index);
                  setZoomed(false);
                }}
                aria-label={`Show photo: ${photo.label}`}
                className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-navy/5 ring-1 ring-navy/10 transition-shadow duration-200 hover:shadow-xl hover:shadow-navy/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white lg:aspect-auto"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/60 to-transparent p-3 text-left text-xs font-semibold text-white">
                  {photo.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
