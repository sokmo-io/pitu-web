import type { CSSProperties } from "react";
import { Wordmark } from "./icons";

const rooms = [
  { host: "example.com", port: 8001 },
  { host: "shop.example.com", port: 8002 },
  { host: "example.net", port: 8003 },
];

interface Size {
  className: string;
  width: number;
  height: number;
  margin: number;
  /** Where the front wall and the wall of the rooms stand. */
  front: number;
  inner: number;
  /** Thickness of the outer and the inner walls. */
  outerWall: number;
  innerWall: number;
  /** Width of the front door and of the doors of the rooms. */
  door: number;
  roomDoor: number;
  text: number;
  font: number;
  logo: [x: number, y: number, width: number];
}

const large: Size = {
  className: "plan-large",
  width: 620,
  height: 560,
  margin: 8,
  front: 112,
  inner: 350,
  outerWall: 12,
  innerWall: 8,
  door: 136,
  roomDoor: 62,
  text: 448,
  font: 14,
  logo: [148, 46, 88],
};
const small: Size = {
  className: "plan-small",
  width: 350,
  height: 318,
  margin: 2,
  front: 44,
  inner: 164,
  outerWall: 8,
  innerWall: 6,
  door: 78,
  roomDoor: 36,
  text: 215,
  font: 12.5,
  logo: [62, 20, 54],
};

const n = (value: number) => Math.round(value * 10) / 10;
const points = (...all: [number, number][]) => all.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
const delay = (seconds: number, extra?: CSSProperties) => ({ "--at": seconds + "s", ...extra }) as CSSProperties;

/** A door as in a floor plan: the leaf stands open, the arc shows how it swings. Closed, the leaf points down. */
function Door({ x, y, size, open, className, at }: { x: number; y: number; size: number; open: number; className: string; at: number }) {
  const angle = (open * Math.PI) / 180;
  const end = [n(x + size * Math.cos(angle)), n(y - size * Math.sin(angle))];
  return (
    <g className={className}>
      <path className="swing" style={delay(at)} d={`M${end}A${size} ${size} 0 0 1 ${x} ${n(y + size)}`} />
      <line
        className="plan-leaf"
        x1={x}
        y1={y}
        x2={end[0]}
        y2={end[1]}
        style={delay(at, { transformOrigin: `${x}px ${y}px`, "--closed": open + 90 + "deg" } as CSSProperties)}
      />
      <circle className="hinge" cx={x} cy={y} r={className === "front-door" ? 4.5 : 2.5} />
    </g>
  );
}

/** The floor plan of a server: requests come in through one door, and each room behind it is a site. */
function FloorPlan(size: Size) {
  const { width, height, margin, front, inner, outerWall, innerWall, door, roomDoor, text, font, logo } = size;
  const right = width - margin;
  const [top, bottom] = [margin, height - margin];
  const [insideTop, insideBottom] = [top + outerWall, bottom - outerWall];
  const hall = front + outerWall;
  const room = inner + innerWall;
  const roomRight = right - outerWall;
  const roomHeight = (insideBottom - insideTop - 2 * innerWall) / 3;
  const doorTop = n(height / 2 - door / 2);
  const doorBottom = doorTop + door;
  const places = rooms.map((site, i) => {
    const y = n(insideTop + i * (roomHeight + innerWall));
    const middle = n(y + roomHeight / 2);
    const lane = n(doorTop + (door * (i + 0.5)) / 3);
    return {
      ...site,
      y,
      middle,
      from: middle - roomDoor / 2,
      to: middle + roomDoor / 2,
      band: [doorTop + (door * i) / 3, doorTop + (door * (i + 1)) / 3],
      route: `M4 ${lane}H${hall}L${inner} ${middle}H${text - 18}`,
    };
  });

  return (
    <svg className={size.className} viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      {places.map(({ host, band, from, to, y }, i) => (
        <g key={host} className="light" style={delay(0.45 + i * 0.06)}>
          <polygon points={points([hall, band[0]], [inner, from], [inner, to], [hall, band[1]])} />
          <polygon
            points={points(
              [inner, from],
              [room, from],
              [roomRight, y + roomHeight * 0.1],
              [roomRight, y + roomHeight * 0.9],
              [room, to],
              [inner, to],
            )}
          />
        </g>
      ))}
      <path
        className="wall"
        d={
          `M${front} ${top}H${right}V${bottom}H${front}V${doorBottom}H${hall}V${insideBottom}H${roomRight}V${insideTop}H${hall}V${doorTop}H${front}Z` +
          // The wall of the rooms stops at each door, and two walls stand between the rooms.
          [insideTop, ...places.map((p) => p.to)]
            .map((y, i) => `M${inner} ${n(y)}H${room}V${n(places[i]?.from ?? insideBottom)}H${inner}Z`)
            .join("") +
          places
            .slice(1)
            .map((p) => `M${room} ${n(p.y - innerWall)}H${roomRight}V${p.y}H${room}Z`)
            .join("")
        }
      />
      {places.map(({ host, middle }) => {
        const half = roomHeight * 0.24;
        return (
          <g key={host} className="window">
            <rect x={roomRight} y={n(middle - half)} width={outerWall} height={n(half * 2)} />
            <path d={`M${roomRight + outerWall / 2} ${n(middle - half)}V${n(middle + half)}`} />
          </g>
        );
      })}
      {front > 90 && (
        <text className="room-port" x="4" y={doorTop + 4} fontSize={font - 0.5}>
          Requests
        </text>
      )}
      {places.map(({ host, route }) => (
        <path key={host} className="plan-route" d={route} />
      ))}
      {places.map(({ host, from }, i) => (
        <Door key={host} className="room-door" x={room} y={from} size={roomDoor} open={24} at={0.6 + i * 0.07} />
      ))}
      <Door className="front-door" x={hall} y={doorTop} size={door} open={40} at={0.15} />

      {places.map(({ host, route }, i) =>
        [0, 0.36].map((later) => (
          <circle
            key={host + later}
            className="walker"
            r={font / 3}
            style={delay(0.8 + i * 0.12 + later, { offsetPath: `path("${route}")` })}
          />
        )),
      )}
      {places.map(({ host, port, middle }, i) => (
        <g key={host}>
          <circle className="arrived" cx={text - 18} cy={middle} r={font / 3} style={delay(1.65 + i * 0.12)} />
          <text className="room-name" x={text} y={middle - 4} fontSize={font}>
            {host}
          </text>
          <text className="room-port" x={text} y={middle + font + 2} fontSize={font - 0.5}>
            port {port}
          </text>
        </g>
      ))}
      <Wordmark x={logo[0]} y={logo[1]} width={logo[2]} height={(logo[2] * 40) / 77.5} />
    </svg>
  );
}

export function Plan() {
  return (
    <figure className="plan">
      <div
        role="img"
        aria-label="A floor plan. Requests come in through one open door, Pitu. Behind it are three rooms, each with its own door: example.com on port 8001, shop.example.com on port 8002 and example.net on port 8003."
      >
        <FloorPlan {...large} />
        <FloorPlan {...small} />
      </div>
      <figcaption>
        Every request comes in through Pitu and goes to the right site.
      </figcaption>
    </figure>
  );
}
