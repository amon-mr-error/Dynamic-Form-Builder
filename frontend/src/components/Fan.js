// Each page turns about the same corner, forming a continuous colour spectrum.
const inks = [
  "#8266ff",
  "#526bff",
  "#38bdf8",
  "#50e6cb",
  "#dcfa73",
  "#ffbc61",
  "#ff7666",
  "#f68bcc",
  "#c5a1ff",
];
export default function Fan() {
  return (
    <svg className="fan" aria-hidden="true" viewBox="0 0 600 500">
      {Array.from({ length: 54 }, (_, i) => {
        const index = i / 6;
        return (
          <rect
            key={i}
            x="282"
            y="32"
            width="166"
            height="231"
            rx="19"
            fill={inks[Math.floor(index)]}
            stroke="#201842"
            strokeWidth="2.3"
            transform={"rotate(" + (-115 + i * 5.55) + " 292 255)"}
          />
        );
      })}
    </svg>
  );
}
