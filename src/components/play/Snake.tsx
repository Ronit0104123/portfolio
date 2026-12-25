"use client";

import { effect } from "@/lib/effects";

import { useEffect, useRef, useState } from "react";

export type Dir = "up" | "down" | "left" | "right";
const W = 22;
const H = 12;
const step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

const start = {
  body: [
    [5, 6],
    [4, 6],
    [3, 6],
  ],
  food: [15, 6],
  heading: "right" as Dir,
  score: 0,
  over: false,
};

/** `turnRef` is a ref so the parent can steer from physical or on-screen keys. */
export function Snake({ turnRef }: { turnRef: React.RefObject<Dir> }) {
  const [game, setGame] = useState(start);
  const ate = useRef(0);
  useEffect(() => {
    if (game.score) effect("cup", 0.65, 1.3);
  }, [game.score]);

  useEffect(() => {
    turnRef.current = "right";
    const timer = setInterval(() => {
      setGame((g) => {
        if (g.over) return g;
        const next = turnRef.current;
        const reverse =
          step[next][0] + step[g.heading][0] === 0 &&
          step[next][1] + step[g.heading][1] === 0;
        const heading = reverse ? g.heading : next;
        const head = [
          (g.body[0][0] + step[heading][0] + W) % W,
          (g.body[0][1] + step[heading][1] + H) % H,
        ];
        const hit = (p: number[]) => p[0] === head[0] && p[1] === head[1];
        if (g.body.slice(0, -1).some(hit)) return { ...g, over: true };
        const eats = hit(g.food);
        const body = [head, ...g.body.slice(0, eats ? undefined : -1)];
        let food = g.food;
        if (eats) {
          let n = ++ate.current * 97;
          do {
            n += 31;
            food = [n % W, Math.floor(n / W) % H];
          } while (body.some((p) => p[0] === food[0] && p[1] === food[1]));
        }
        return { body, food, heading, score: body.length - 3, over: false };
      });
    }, 130);
    return () => clearInterval(timer);
  }, [turnRef]);

  return (
    <div className="snake">
      <div role="status">
        {game.over ? "Game over" : "Snake"} · score {game.score} ·{" "}
        {game.over ? "press Enter to replay" : "arrows or WASD, Esc quits"}
      </div>
      <svg viewBox={`0 0 ${W * 10} ${H * 10}`} aria-label="Snake game board">
        {game.body.map(([x, y], i) => (
          <rect
            key={i}
            x={x * 10 + 0.5}
            y={y * 10 + 0.5}
            width="9"
            height="9"
            rx="2"
            fill={i ? "#a6e7be" : "#fffaf0"}
          />
        ))}
        <circle
          cx={game.food[0] * 10 + 5}
          cy={game.food[1] * 10 + 5}
          r="4"
          fill="#ff6028"
        />
      </svg>
    </div>
  );
}
