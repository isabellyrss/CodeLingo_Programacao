import React, { useMemo } from "react";

interface Particle {
  id: number;
  left: string;
  delay: string;
  size: string;
  color: string;
  shape: "square" | "circle" | "triangle" | "ribbon";
  animationClass: string;
}

const COLORS = [
  "bg-indigo-500",
  "bg-pink-500",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-rose-500",
  "bg-cyan-400",
  "bg-purple-500",
  "bg-teal-400",
  "bg-yellow-300"
];

const SHAPES: ("square" | "circle" | "triangle" | "ribbon")[] = [
  "square",
  "circle",
  "triangle",
  "ribbon"
];

const ANIMATIONS = ["animate-confetti-1", "animate-confetti-2", "animate-confetti-3"];

export default function ConfettiEffect() {
  const particles = useMemo<Particle[]>(() => {
    const list: Particle[] = [];
    for (let i = 0; i < 50; i++) {
      const leftVal = Math.random() * 100;
      const delayVal = Math.random() * 4.5;
      const sizeVal = 6 + Math.floor(Math.random() * 8); // 6 to 14px
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const animationClass = ANIMATIONS[Math.floor(Math.random() * ANIMATIONS.length)];

      list.push({
        id: i,
        left: `${leftVal}%`,
        delay: `${delayVal}s`,
        size: `${sizeVal}px`,
        color,
        shape,
        animationClass
      });
    }
    return list;
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" id="confetti-particles-container">
      {particles.map((p) => {
        const style: React.CSSProperties = {
          left: p.left,
          animationDelay: p.delay,
          width: p.size,
          height: p.shape === "triangle" ? "0" : p.size,
        };

        // Custom shape styling
        let shapeClass = "";
        if (p.shape === "circle") {
          shapeClass = `${p.color} rounded-full`;
        } else if (p.shape === "square") {
          shapeClass = p.color;
        } else if (p.shape === "ribbon") {
          shapeClass = `${p.color} rounded-sm opacity-80 rotate-12 skew-x-12`;
          style.width = parseFloat(p.size) * 0.45 + "px";
          style.height = parseFloat(p.size) * 1.8 + "px";
        } else if (p.shape === "triangle") {
          // CSS Triangle
          shapeClass = "";
          style.borderLeft = `${parseFloat(p.size) / 2}px solid transparent`;
          style.borderRight = `${parseFloat(p.size) / 2}px solid transparent`;
          const hexOrTailwindColor = p.color === "bg-indigo-500" ? "#6366f1" :
                                     p.color === "bg-pink-500" ? "#ec4899" :
                                     p.color === "bg-amber-400" ? "#fbbf24" :
                                     p.color === "bg-emerald-400" ? "#34d399" :
                                     p.color === "bg-rose-500" ? "#f43f5e" :
                                     p.color === "bg-cyan-400" ? "#22d3ee" :
                                     p.color === "bg-purple-500" ? "#a855f7" :
                                     p.color === "bg-teal-400" ? "#2dd4bf" : "#fde047";
          style.borderBottom = `${p.size}px solid ${hexOrTailwindColor}`;
        }

        return (
          <div
            key={p.id}
            id={`confetti-p-${p.id}`}
            className={`absolute top-0 opacity-0 ${shapeClass} ${p.animationClass}`}
            style={style}
          />
        );
      })}
    </div>
  );
}
