import { cn } from '../../utils/cn';
import { Ring } from '../RingedWord/Ring';

export interface Marker {
  label: string;
  value: number;
}

export interface MarkerScaleProps {
  markers: readonly Marker[];
  max?: number;
  className?: string;
}

/** Taste markers of a recipe, each as a row of inked and empty rings. */
export function MarkerScale({ markers, max = 5, className }: MarkerScaleProps) {
  return (
    <dl className={cn('space-y-1 font-mono text-caption text-ink', className)}>
      {markers.map((marker) => (
        <div key={marker.label} className="flex items-center gap-3">
          <dt className="w-24">{marker.label}</dt>
          <dd className="flex">
            <span className="sr-only">
              {marker.value} sur {max}
            </span>
            {Array.from({ length: max }, (_, i) => (
              <Ring
                key={i}
                filled={i < marker.value}
                className="-ml-px size-3.5 first:ml-0"
              />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
