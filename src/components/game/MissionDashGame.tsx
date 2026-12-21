"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Gamepad2, Pause, Play, RefreshCw, Sparkles, Trophy, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * سبرنت المذاكرة — MISSION DASH
 * لعبة أوفلاين احترافية خفيفة وسهلة (60fps Canvas + Web Audio SFX بدون أي ملفات خارجية).
 * التحكم: لمسة على الشاشة / Space / السهم لفوق للقفز (والقفز المزدوج!).
 */

const HIGH_SCORE_KEY = "mission-edu-dash-best-v1";
const LOGICAL_W = 760;
const LOGICAL_H = 320;
const GROUND_Y = 264;

type GameStatus = "idle" | "running" | "paused" | "over";

type Obstacle = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "phone" | "clock" | "zzz";
  passed: boolean;
};

type Pickup = {
  x: number;
  y: number;
  r: number;
  kind: "star" | "book" | "shield";
  taken: boolean;
  bob: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
};

type FloatingText = {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
};

function rankForScore(score: number): { title: string; tone: string } {
  if (score >= 1000) return { title: "أسطورة الثانوية", tone: "bg-ink text-lime" };
  if (score >= 600) return { title: "نجم المذاكرة", tone: "bg-cobalt text-cream" };
  if (score >= 300) return { title: "متفوّق", tone: "bg-lime text-ink" };
  if (score >= 120) return { title: "مجتهد", tone: "bg-tangerine text-ink" };
  return { title: "بداية سبرنت", tone: "bg-butter text-ink" };
}

function playTone(ctxRef: React.MutableRefObject<AudioContext | null>, muted: boolean, freq: number, endFreq: number, dur = 0.11, type: OscillatorType = "triangle") {
  if (muted || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), ctx.currentTime + dur);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // الصوت اختياري تماماً
  }
}

export function MissionDashGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [combo, setCombo] = useState(1);
  const [hasShield, setHasShield] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [online, setOnline] = useState(true);

  const stateRef = useRef({
    status: "idle" as GameStatus,
    score: 0,
    distance: 0,
    speed: 310,
    combo: 1,
    comboTimer: 0,
    muted: false,
    best: 0,
    player: {
      x: 112,
      y: GROUND_Y,
      vy: 0,
      w: 44,
      h: 52,
      jumps: 0,
      shield: false,
      invuln: 0,
      squash: 1,
      runPhase: 0,
    },
    obstacles: [] as Obstacle[],
    pickups: [] as Pickup[],
    particles: [] as Particle[],
    floats: [] as FloatingText[],
    spawnTimer: 1.1,
    pickupTimer: 0.7,
    clouds: [
      { x: 120, y: 54, s: 0.9 },
      { x: 420, y: 82, s: 0.7 },
      { x: 660, y: 46, s: 1.05 },
    ],
    groundOffset: 0,
  });

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) ?? 0);
        if (Number.isFinite(saved) && saved > 0) {
          setBest(saved);
          stateRef.current.best = saved;
        }
      } catch {}
      setOnline(navigator.onLine);
    }, 0);

    const syncOnline = () => setOnline(navigator.onLine);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  useEffect(() => {
    stateRef.current.muted = muted;
  }, [muted]);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 10) => {
    const arr = stateRef.current.particles;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 170;
      arr.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        size: 4 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }, []);

  const startGame = useCallback(() => {
    const st = stateRef.current;
    st.status = "running";
    st.score = 0;
    st.distance = 0;
    st.speed = 315;
    st.combo = 1;
    st.comboTimer = 0;
    st.obstacles = [];
    st.pickups = [];
    st.particles = [];
    st.floats = [];
    st.spawnTimer = 1.0;
    st.pickupTimer = 0.5;
    st.player = {
      x: 112,
      y: GROUND_Y,
      vy: 0,
      w: 44,
      h: 52,
      jumps: 0,
      shield: false,
      invuln: 0,
      squash: 1,
      runPhase: 0,
    };
    setScore(0);
    setCombo(1);
    setHasShield(false);
    setIsNewBest(false);
    setStatus("running");
    playTone(audioRef, st.muted, 340, 620, 0.14);
  }, []);

  const jump = useCallback(() => {
    const st = stateRef.current;
    if (st.status === "idle" || st.status === "over") {
      startGame();
      return;
    }
    if (st.status === "paused") {
      st.status = "running";
      setStatus("running");
      return;
    }
    const p = st.player;
    if (p.jumps < 2) {
      p.vy = p.jumps === 0 ? -620 : -555;
      p.jumps += 1;
      p.squash = 1.24;
      spawnBurst(p.x + p.w / 2, p.y, p.jumps === 1 ? "#FAF6EE" : "#C9FF3B", 7);
      playTone(audioRef, st.muted, p.jumps === 1 ? 300 : 480, p.jumps === 1 ? 540 : 820, 0.1);
    }
  }, [spawnBurst, startGame]);

  const togglePause = useCallback(() => {
    const st = stateRef.current;
    if (st.status === "running") {
      st.status = "paused";
      setStatus("paused");
    } else if (st.status === "paused") {
      st.status = "running";
      setStatus("running");
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        jump();
      } else if (e.code === "KeyP" || e.code === "Escape") {
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump, togglePause]);

  // الحلقة الرئيسية 60fps
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let uiSync = 0;

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.closePath();
    };

    const draw = () => {
      const st = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
        canvas.width = LOGICAL_W * dpr;
        canvas.height = LOGICAL_H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isNight = Math.floor(st.score / 350) % 2 === 1;
      const sky = isNight ? "#1834D6" : "#FAF6EE";
      const lineCol = isNight ? "rgba(250,246,238,0.12)" : "rgba(17,14,31,0.08)";
      const ink = "#110E1F";

      // خلفية السماء + خطوط كراسة
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.5;
      for (let y = 36; y < GROUND_Y; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_W, y);
        ctx.stroke();
      }

      // سحب أو نجوم
      for (const c of st.clouds) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, c.s);
        if (isNight) {
          ctx.fillStyle = "#C9FF3B";
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.5;
          roundRect(-28, -10, 56, 22, 11);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // الأرضية + خط Lime متحرك
      ctx.fillStyle = "#F2E9D8";
      ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
      ctx.fillStyle = ink;
      ctx.fillRect(0, GROUND_Y, LOGICAL_W, 10);
      ctx.fillStyle = "#C9FF3B";
      for (let x = -(st.groundOffset % 44); x < LOGICAL_W + 44; x += 44) {
        ctx.fillRect(x, GROUND_Y + 3, 22, 4);
      }

      // العقبات (المشتتات)
      for (const ob of st.obstacles) {
        ctx.save();
        // ظل صلب
        ctx.fillStyle = ink;
        roundRect(ob.x + 4, ob.y + 4, ob.w, ob.h, 10);
        ctx.fill();

        if (ob.kind === "phone") {
          ctx.fillStyle = "#FF4D2D";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          roundRect(ob.x, ob.y, ob.w, ob.h, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FAF6EE";
          roundRect(ob.x + 6, ob.y + 8, ob.w - 12, ob.h - 20, 4);
          ctx.fill();
          ctx.fillStyle = "#110E1F";
          ctx.font = "bold 16px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("!", ob.x + ob.w / 2, ob.y + ob.h / 2 + 2);
        } else if (ob.kind === "clock") {
          ctx.fillStyle = "#FF9F1C";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          roundRect(ob.x, ob.y, ob.w, ob.h, 14);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ob.x + ob.w / 2, ob.y + ob.h / 2);
          ctx.lineTo(ob.x + ob.w / 2, ob.y + 10);
          ctx.moveTo(ob.x + ob.w / 2, ob.y + ob.h / 2);
          ctx.lineTo(ob.x + ob.w - 10, ob.y + ob.h / 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          roundRect(ob.x, ob.y, ob.w, ob.h, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#2447FF";
          ctx.font = "900 15px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Zzz", ob.x + ob.w / 2, ob.y + ob.h / 2 + 5);
        }
        ctx.restore();
      }

      // النقاط والمكافآت
      for (const pk of st.pickups) {
        if (pk.taken) continue;
        const py = pk.y + Math.sin(pk.bob) * 5;
        ctx.save();
        ctx.translate(pk.x, py);
        if (pk.kind === "star") {
          ctx.fillStyle = "#C9FF3B";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let i = 0; i < 8; i += 1) {
            const rad = i % 2 === 0 ? pk.r : pk.r * 0.45;
            const a = (Math.PI * i) / 4 - Math.PI / 2;
            const px = Math.cos(a) * rad;
            const qy = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(px, qy);
            else ctx.lineTo(px, qy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (pk.kind === "book") {
          ctx.fillStyle = "#FF9F1C";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.6;
          roundRect(-14, -11, 28, 22, 5);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(0, 11);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#2447FF";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, pk.r + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#C9FF3B";
          ctx.font = "900 13px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("★", 0, 5);
        }
        ctx.restore();
      }

      // اللاعب (طالب MISSION EDU)
      const p = st.player;
      const blink = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
      if (!blink) {
        ctx.save();
        const cx = p.x + p.w / 2;
        const bottom = p.y;
        ctx.translate(cx, bottom);
        ctx.scale(2 - p.squash, p.squash);

        if (p.shield) {
          ctx.strokeStyle = "#C9FF3B";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, -p.h / 2, 36, 0, Math.PI * 2);
          ctx.stroke();
        }

        // رجلين متحركة
        const stride = p.y < GROUND_Y ? 6 : Math.sin(p.runPhase) * 7;
        ctx.fillStyle = ink;
        roundRect(-12 + stride * 0.4, -14, 9, 14, 4);
        ctx.fill();
        roundRect(3 - stride * 0.4, -14, 9, 14, 4);
        ctx.fill();

        // الجسم Cobalt
        ctx.fillStyle = "#2447FF";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        roundRect(-18, -36, 36, 26, 10);
        ctx.fill();
        ctx.stroke();

        // الراس
        ctx.fillStyle = "#F2E9D8";
        ctx.beginPath();
        ctx.arc(0, -45, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // عين + ابتسامة
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(5, -46, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // قبعة التخرج
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(0, -68);
        ctx.lineTo(22, -60);
        ctx.lineTo(0, -52);
        ctx.lineTo(-22, -60);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#C9FF3B";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, -59);
        ctx.lineTo(-21, -48);
        ctx.stroke();

        ctx.restore();
      }

      // الجزيئات والنصوص الطائرة
      for (const pt of st.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        ctx.strokeRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      for (const fl of st.floats) {
        ctx.globalAlpha = Math.min(1, fl.life * 1.4);
        ctx.fillStyle = fl.color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.font = "900 17px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText(fl.text, fl.x, fl.y);
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const st = stateRef.current;

      if (st.status === "running") {
        st.speed = Math.min(590, st.speed + dt * 9.5);
        st.distance += st.speed * dt;
        st.score += dt * 11;
        st.groundOffset += st.speed * dt;

        // السحب
        for (const c of st.clouds) {
          c.x -= st.speed * 0.14 * dt;
          if (c.x < -50) c.x = LOGICAL_W + 60;
        }

        // الكومبو
        if (st.comboTimer > 0) {
          st.comboTimer -= dt;
          if (st.comboTimer <= 0) {
            st.combo = 1;
            setCombo(1);
          }
        }

        // حركة اللاعب
        const p = st.player;
        p.vy += 1780 * dt;
        p.y += p.vy * dt;
        p.runPhase += dt * (st.speed * 0.042);
        p.squash += (1 - p.squash) * Math.min(1, dt * 14);
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

        if (p.y >= GROUND_Y) {
          if (p.jumps > 0) {
            p.squash = 0.84;
            spawnBurst(p.x + p.w / 2, GROUND_Y, "#F2E9D8", 5);
          }
          p.y = GROUND_Y;
          p.vy = 0;
          p.jumps = 0;
        }

        // توليد العقبات
        st.spawnTimer -= dt;
        if (st.spawnTimer <= 0) {
          const r = Math.random();
          if (r < 0.45) {
            st.obstacles.push({ x: LOGICAL_W + 30, y: GROUND_Y - 46, w: 34, h: 46, kind: "phone", passed: false });
          } else if (r < 0.78) {
            st.obstacles.push({ x: LOGICAL_W + 30, y: GROUND_Y - 38, w: 40, h: 38, kind: "clock", passed: false });
          } else {
            st.obstacles.push({ x: LOGICAL_W + 30, y: GROUND_Y - 94, w: 54, h: 34, kind: "zzz", passed: false });
          }
          const minGap = Math.max(0.75, 1.45 - (st.speed - 315) / 650);
          st.spawnTimer = minGap + Math.random() * 0.65;
        }

        // توليد المكافآت
        st.pickupTimer -= dt;
        if (st.pickupTimer <= 0) {
          const r = Math.random();
          const kind = r < 0.12 && !p.shield ? "shield" : r < 0.35 ? "book" : "star";
          const yChoices = [GROUND_Y - 46, GROUND_Y - 92, GROUND_Y - 128];
          st.pickups.push({
            x: LOGICAL_W + 40,
            y: yChoices[Math.floor(Math.random() * yChoices.length)],
            r: 14,
            kind,
            taken: false,
            bob: Math.random() * Math.PI * 2,
          });
          st.pickupTimer = 0.85 + Math.random() * 0.9;
        }

        // تحديث وفحص الاصطدام مع العقبات
        const px1 = p.x + 8;
        const py1 = p.y - p.h + 6;
        const px2 = p.x + p.w - 8;
        const py2 = p.y - 4;

        for (const ob of st.obstacles) {
          ob.x -= st.speed * dt;
          if (px2 > ob.x + 4 && px1 < ob.x + ob.w - 4 && py2 > ob.y + 4 && py1 < ob.y + ob.h - 4) {
            if (p.invuln > 0) continue;
            if (p.shield) {
              p.shield = false;
              p.invuln = 1.1;
              setHasShield(false);
              ob.x = -200;
              spawnBurst(p.x + p.w / 2, p.y - 26, "#C9FF3B", 16);
              st.floats.push({ x: p.x + 22, y: p.y - 68, text: "الدرع أنقذك!", color: "#C9FF3B", life: 0.9 });
              playTone(audioRef, st.muted, 420, 180, 0.22, "sawtooth");
            } else {
              st.status = "over";
              setStatus("over");
              const finalScore = Math.floor(st.score);
              setScore(finalScore);
              if (finalScore > st.best) {
                st.best = finalScore;
                setBest(finalScore);
                setIsNewBest(true);
                try {
                  localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
                } catch {}
                spawnBurst(p.x + 22, p.y - 30, "#C9FF3B", 22);
              } else {
                spawnBurst(p.x + 22, p.y - 30, "#FF4D2D", 16);
              }
              playTone(audioRef, st.muted, 240, 80, 0.28, "sawtooth");
              break;
            }
          }
        }
        st.obstacles = st.obstacles.filter((o) => o.x + o.w > -40);

        // تحديث والتقاط المكافآت
        for (const pk of st.pickups) {
          pk.x -= st.speed * dt;
          pk.bob += dt * 5;
          if (!pk.taken) {
            const dx = pk.x - (p.x + p.w / 2);
            const dy = pk.y - (p.y - p.h / 2);
            if (dx * dx + dy * dy < 34 * 34) {
              pk.taken = true;
              if (pk.kind === "shield") {
                p.shield = true;
                setHasShield(true);
                spawnBurst(pk.x, pk.y, "#2447FF", 12);
                st.floats.push({ x: pk.x, y: pk.y - 12, text: "درع التخرج!", color: "#C9FF3B", life: 0.9 });
                playTone(audioRef, st.muted, 520, 960, 0.16);
              } else {
                st.combo = Math.min(4, st.combo + (st.comboTimer > 0 ? 1 : 0));
                st.comboTimer = 3.2;
                setCombo(st.combo);
                const pts = (pk.kind === "book" ? 35 : 15) * st.combo;
                st.score += pts;
                spawnBurst(pk.x, pk.y, pk.kind === "book" ? "#FF9F1C" : "#C9FF3B", 10);
                st.floats.push({
                  x: pk.x,
                  y: pk.y - 10,
                  text: st.combo > 1 ? `+${pts} (×${st.combo})` : `+${pts}`,
                  color: "#C9FF3B",
                  life: 0.75,
                });
                playTone(audioRef, st.muted, 580 + st.combo * 70, 920 + st.combo * 80, 0.11);
              }
            }
          }
        }
        st.pickups = st.pickups.filter((pk) => !pk.taken && pk.x > -40);

        // الجزيئات والنصوص
        for (const pt of st.particles) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 460 * dt;
          pt.life -= dt;
        }
        st.particles = st.particles.filter((pt) => pt.life > 0);
        for (const fl of st.floats) {
          fl.y -= 42 * dt;
          fl.life -= dt;
        }
        st.floats = st.floats.filter((fl) => fl.life > 0);

        uiSync += dt;
        if (uiSync > 0.08) {
          uiSync = 0;
          setScore(Math.floor(st.score));
        }
      }

      draw();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spawnBurst]);

  const rank = rankForScore(score);

  return (
    <div className="mx-auto w-full max-w-[820px]">
      {/* شريط الحالة */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-card border-[3px] border-ink bg-paper p-3.5 shadow-pop sm:p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink bg-cobalt text-lime shadow-pop-sm">
            <Gamepad2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-lalezar text-[22px] leading-none text-ink sm:text-[26px]">سبرنت المذاكرة</h1>
            <p className="mt-1 text-[12px] font-bold text-ink/65">شغالة 100% أوفلاين — اقفز فوق المشتتات ولمّ النقاط!</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-[11.5px] font-extrabold",
              online ? "bg-lime text-ink" : "bg-vermilion text-ink",
            )}
          >
            {online ? <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
            {online ? "متصل بالنت" : "أوفلاين"}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            className="press-pop grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-butter text-ink shadow-pop-sm"
          >
            {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
          </button>
          {status === "running" || status === "paused" ? (
            <button
              type="button"
              onClick={togglePause}
              aria-label={status === "paused" ? "استكمال" : "إيقاف مؤقت"}
              className="press-pop grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-pop-sm"
            >
              {status === "paused" ? <Play className="h-4.5 w-4.5" /> : <Pause className="h-4.5 w-4.5" />}
            </button>
          ) : null}
        </div>
      </div>

      {/* العدادات */}
      <div className="mb-3 grid grid-cols-3 gap-2.5">
        <div className="rounded-btn border-2 border-ink bg-cobalt p-2.5 text-center text-cream shadow-pop-sm">
          <p className="text-[11px] font-extrabold text-lime">النقاط</p>
          <p className="font-lalezar text-[24px] leading-tight">{score.toLocaleString("en-US")}</p>
        </div>
        <div className="rounded-btn border-2 border-ink bg-paper p-2.5 text-center shadow-pop-sm">
          <p className="flex items-center justify-center gap-1 text-[11px] font-extrabold text-ink/65">
            <Trophy className="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
            أعلى رقم
          </p>
          <p className="font-lalezar text-[24px] leading-tight text-ink">{best.toLocaleString("en-US")}</p>
        </div>
        <div className={cn("rounded-btn border-2 border-ink p-2.5 text-center shadow-pop-sm", rank.tone)}>
          <p className="text-[11px] font-extrabold opacity-80">{hasShield ? "درع مفعّل" : combo > 1 ? `كومبو ×${combo}` : "الرتبة"}</p>
          <p className="truncate font-lalezar text-[18px] leading-tight">{rank.title}</p>
        </div>
      </div>

      {/* ساحة اللعبة */}
      <div className="relative overflow-hidden rounded-hero border-[3px] border-ink bg-cream shadow-pop">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            e.preventDefault();
            jump();
          }}
          className="block aspect-[760/320] w-full cursor-pointer touch-none select-none"
          aria-label="ساحة لعبة سبرنت المذاكرة — اضغط للقفز"
        />

        {/* شاشة البداية / التوقف / النهاية */}
        {status !== "running" ? (
          <div className="absolute inset-0 grid place-items-center bg-ink/55 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-[360px] rounded-card border-[3px] border-ink bg-cream p-5 text-center shadow-pop">
              {status === "idle" ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-3 py-1 text-[12px] font-extrabold text-ink">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    لمسة واحدة = قفز · لمستين = قفز مزدوج
                  </span>
                  <h2 className="mt-3 font-lalezar text-[26px] leading-tight text-ink">جاهز تبدأ السبرنت؟</h2>
                  <p className="mt-1.5 text-[13px] font-bold leading-relaxed text-ink/75">
                    عدّي الموبايل والسهر والتسويف، ولمّ النجوم والكتب عشان ترفع رقمك القياسي!
                  </p>
                  <Button type="button" variant="primary" size="lg" onClick={startGame} icon={<Play className="h-4.5 w-4.5" />} iconPosition="start" className="mt-4 w-full">
                    ابدأ اللعب
                  </Button>
                </>
              ) : status === "paused" ? (
                <>
                  <h2 className="font-lalezar text-[26px] text-ink">اللعبة متوقفة مؤقتاً</h2>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <Button type="button" variant="lime" size="md" onClick={togglePause} className="w-full">
                      كمّل
                    </Button>
                    <Button type="button" variant="paper" size="md" onClick={startGame} className="w-full">
                      من الأول
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  {isNewBest ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-lime px-3 py-1 text-[12px] font-extrabold text-ink">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      رقم قياسي جديد!
                    </span>
                  ) : null}
                  <h2 className="mt-2 font-lalezar text-[26px] leading-tight text-ink">خبطت في مشتّت!</h2>
                  <p className="mt-1 text-[14px] font-extrabold text-cobalt">
                    جمّعت {score.toLocaleString("en-US")} نقطة · {rank.title}
                  </p>
                  <Button type="button" variant="primary" size="lg" onClick={startGame} icon={<RefreshCw className="h-4.5 w-4.5" />} iconPosition="start" className="mt-4 w-full">
                    العب تاني
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* زر قفز كبير للموبايل + دليل سريع */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            jump();
          }}
          className="press-pop min-h-[56px] w-full rounded-full border-[3px] border-ink bg-lime px-6 font-lalezar text-[22px] text-ink shadow-pop sm:w-auto sm:min-w-[220px]"
        >
          {status === "running" ? "اقفز! (لمسة / Space)" : "ابدأ السبرنت"}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[12px] font-bold text-ink/75 sm:justify-end">
          <span className="rounded-full border-2 border-ink/25 bg-paper px-3 py-1">★ نجمة +15</span>
          <span className="rounded-full border-2 border-ink/25 bg-paper px-3 py-1">كتاب +35</span>
          <span className="rounded-full border-2 border-ink/25 bg-paper px-3 py-1">درع = حماية</span>
          {online ? (
            <Link href="/board" className="rounded-full border-2 border-ink bg-cobalt px-3.5 py-1 font-extrabold text-cream">
              ارجع للوحة الطلاب
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default MissionDashGame;
