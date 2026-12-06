import type { CSSProperties } from "react";
import {
  drawings,
  wheelSpokes,
  type DrawingItem,
  type Wheel,
} from "@/lib/cars";
type View = keyof typeof drawings;
function Item({ item, i }: { item: DrawingItem; i: number }) {
  const style = { "--i": i } as CSSProperties;
  if ("ellipse" in item) {
    const [cx, cy, rx, ry, angle] = item.ellipse;
    return (
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        transform={`rotate(${angle} ${cx} ${cy})`}
        pathLength={1}
        className={`w-${item.weight}`}
        style={style}
      />
    );
  }
  return (
    <path
      d={item.d}
      pathLength={1}
      className={`w-${item.weight}`}
      style={style}
    />
  );
}
// Spokes live in unit-circle space inside the fitted rim ellipse, so they
// sit correctly in perspective.
function WheelFace({ wheel, i }: { wheel: Wheel; i: number }) {
  return (
    <g
      transform={`translate(${wheel.cx} ${wheel.cy}) rotate(${wheel.angle}) scale(${wheel.rx} ${wheel.ry})`}
    >
      <g>
        <circle r={1} className="wheel-bounds" />
        <path
          d={wheelSpokes}
          pathLength={1}
          className="w-detail"
          style={{ "--i": i } as CSSProperties}
        />
        <circle
          r={0.2}
          pathLength={1}
          className="w-detail"
          style={{ "--i": i } as CSSProperties}
        />
      </g>
    </g>
  );
}
function Lines({ view }: { view: View }) {
  const drawing = drawings[view];
  return (
    <>
      {drawing.items.map((item, i) => (
        <Item key={i} item={item} i={i} />
      ))}
      {drawing.wheels.map((wheel, i) => (
        <WheelFace key={i} wheel={wheel} i={drawing.items.length + i} />
      ))}
    </>
  );
}
// Decorative line drawing of the car, set as a monochrome technical figure.
// Lines trace themselves in once revealed; reduced motion shows them drawn.
export function CarDrawing({
  view,
  className = "",
}: {
  view: View;
  className?: string;
}) {
  const drawing = drawings[view];
  return (
    <div
      className={`car-drawing is-${view} ${className}`}
      data-reveal="line"
      aria-hidden="true"
    >
      <svg className="drawing-base" viewBox={drawing.viewBox}>
        <Lines view={view} />
      </svg>
    </div>
  );
}
