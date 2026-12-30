const tau = Math.PI * 2;

// Sample a trefoil curve and wrap rings of dots around its centerline.
function point(t) {
  const radius = 2 + Math.cos(3 * t);
  return [
    radius * Math.sin(2 * t + 0.28),
    -radius * Math.cos(2 * t + 0.28),
    Math.sin(3 * t),
  ];
}

function knotPaths() {
  const bands = Array.from({ length: 18 }, () => []);
  for (let i = 0; i < 300; i++) {
    const t = tau * i / 300;
    const [x, y, z] = point(t);
    const [nextX, nextY, nextZ] = point(t + 0.001);
    const angle = Math.atan2(nextY - y, nextX - x);
    const slope = Math.atan2(nextZ - z, Math.hypot(nextX - x, nextY - y));

    for (let j = 0; j < 56; j++) {
      const a = tau * j / 56 + 2 * t;
      const across = 0.76 * Math.cos(a);
      const along = -0.76 * Math.sin(a) * Math.sin(slope);
      const px = x - across * Math.sin(angle) + along * Math.cos(angle);
      const py = y + across * Math.cos(angle) + along * Math.sin(angle);
      const depth = z + 0.76 * Math.sin(a) * Math.cos(slope);
      const band = Math.floor((depth + 1.8) * 5);
      bands[band].push(`M${(px * 80).toFixed(1)} ${(py * 80).toFixed(1)}h.01`);
    }
  }
  return bands.map(points => points.join(""));
}

const paths = knotPaths();

export default function MindKnot() {
  return (
    <svg viewBox="-316 -318 632 580" aria-hidden="true" fill="none" strokeLinecap="round"
      className="mx-auto w-full max-w-110 md:max-w-none">
      {paths.map((path, i) => (
        <path key={i} d={path} stroke={i > 12 ? "#d6caff" : "#a38aff"}
          strokeOpacity={0.15 + i * 0.049} strokeWidth={1.35 + i * 0.105} />
      ))}
    </svg>
  );
}
