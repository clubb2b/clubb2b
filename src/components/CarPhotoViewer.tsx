import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface CarPhotoViewerProps {
  images: string[];
  vehicleName: string;
  initialIndex?: number;
}

// Mounted only while open, so playback always stops when the dialog closes.
function PhotoGallery({ images, vehicleName, initialIndex = 0 }: CarPhotoViewerProps) {
  const [active, setActive] = useState(Math.min(initialIndex, images.length - 1));
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const drag = useRef<number | null>(null);
  const multiple = images.length > 1;
  const step = (direction: number) => setActive(previous => (previous + direction + images.length) % images.length);
  const manualStep = (direction: number) => {
    setPlaying(false);
    step(direction);
  };

  useEffect(() => {
    if (!playing || !multiple) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(previous => (previous + 1) % images.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, multiple, images.length]);

  return (
    <>
      <DialogTitle className="pr-8 text-xl font-light tracking-wide">{vehicleName}</DialogTitle>
      <DialogDescription>
        {multiple ? "Drag or swipe to explore the photos. Use Play for an automatic tour." : "Explore this car’s available photo."}
        {" "}Photo gallery — not a 3D model.
      </DialogDescription>
      <div
        role="region"
        aria-label={`${vehicleName} photo gallery`}
        tabIndex={0}
        className="relative h-[min(55vh,540px)] w-full touch-pan-y select-none overflow-hidden rounded-lg bg-primary text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-grab active:cursor-grabbing"
        onKeyDown={event => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            manualStep(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onPointerDown={event => {
          if (!multiple || (event.pointerType === "mouse" && event.button !== 0)) return;
          drag.current = event.clientX;
          setPlaying(false);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (drag.current === null) return;
          const distance = event.clientX - drag.current;
          if (Math.abs(distance) >= 48) {
            step(distance < 0 ? 1 : -1);
            drag.current = event.clientX;
          }
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        {images.map((src, index) => (
          <img
            key={`${src}-${index}`}
            src={src}
            alt={`${vehicleName} photo ${index + 1}`}
            aria-hidden={index !== active}
            draggable={false}
            loading="eager"
            onError={() => setFailed(previous => new Set([...previous, index]))}
            className={`absolute inset-0 h-full w-full object-contain ${index === active && !failed.has(index) ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {failed.has(active) && <p className="absolute inset-0 flex items-center justify-center">This photo is unavailable. Try another photo.</p>}
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" aria-label="Previous photo" disabled={!multiple} onClick={() => manualStep(-1)}><ChevronLeft className="h-5 w-5" /></Button>
        <span data-testid="photo-counter" className="min-w-24 text-center text-sm tabular-nums">{active + 1} / {images.length}</span>
        <Button variant="outline" size="icon" aria-label="Next photo" disabled={!multiple} onClick={() => manualStep(1)}><ChevronRight className="h-5 w-5" /></Button>
        <Button variant="outline" disabled={!multiple} onClick={() => setPlaying(previous => !previous)}>
          {playing ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
          {playing ? "Pause" : "Play"}
        </Button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Choose a car photo">
        {images.map((src, index) => (
          <button key={`${src}-${index}`} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={active === index}
            onClick={() => { setPlaying(false); setActive(index); }}
            className={`h-14 w-20 shrink-0 overflow-hidden rounded border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === index ? "border-foreground" : "border-transparent opacity-60"}`}>
            <img src={src} alt="" className="h-full w-full object-cover" draggable={false} />
          </button>
        ))}
      </div>
    </>
  );
}

export default function CarPhotoViewer(props: CarPhotoViewerProps) {
  const [open, setOpen] = useState(false);
  if (!props.images.length) return null;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Explore photos of ${props.vehicleName}`} className="absolute bottom-3 left-3 bg-background/90 text-foreground shadow-lg">
          <Images className="mr-2 h-4 w-4" /> Explore photos
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[95dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-xl">
        {open && <PhotoGallery {...props} />}
      </DialogContent>
    </Dialog>
  );
}