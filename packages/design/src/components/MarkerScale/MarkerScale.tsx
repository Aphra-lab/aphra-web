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
    <dl className={cn('font-mono text-[0.6875rem] text-black', className)}>
      {markers.map((marker) => (
        <div key={marker.label} className="flex h-[1.371875rem] items-center">
          <dt className="w-[5.175rem]">{marker.label}</dt>
          <dd className="flex">
            <span className="sr-only">
              {marker.value} sur {max}
            </span>
            {Array.from({ length: max }, (_, i) => (
              <Ring
                key={i}
                filled={i < marker.value}
                className="size-[0.87rem] overflow-visible"
              />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
