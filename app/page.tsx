"use client";

import { useState, useRef } from "react";

type GenState = "idle" | "loading" | "done" | "error";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [steps, setSteps] = useState(8);
  const [guidance, setGuidance] = useState(3);
  const [strength, setStrength] = useState(0.5);
  const [seed, setSeed] = useState<number | "">("");
  const [status, setStatus] = useState<GenState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [outB64, setOutB64] = useState<string | null>(null);

  const imageRef = useRef<HTMLInputElement | null>(null);
  const maskRef = useRef<HTMLInputElement | null>(null);

  const onGenerate = async () => {
    setStatus("loading");
    setError(null);
    setOutB64(null);

    const fd = new FormData();
    const imgFile = imageRef.current?.files?.[0];
    const maskFile = maskRef.current?.files?.[0];

    if (!imgFile) {
      setError("Загрузите исходное изображение");
      setStatus("error");
      return;
    }
    if (!maskFile) {
      setError("Загрузите маску");
      setStatus("error");
      return;
    }

    fd.append("image", imgFile);
    fd.append("mask", maskFile);
    fd.append("prompt", prompt);
    fd.append("negative_prompt", negativePrompt);
    fd.append("steps", String(steps));
    fd.append("guidance", String(guidance));
    fd.append("strength", String(strength));
    if (seed !== "") fd.append("seed", String(seed));

    try {
      const r = await fetch("/api/inpaint", { method: "POST", body: fd });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (j?.image_base64) {
        setOutB64(j.image_base64);
        setStatus("done");
      } else {
        throw new Error("В ответе нет поля image_base64");
      }
    } catch (e:any) {
      setError(e.message || "Ошибка запроса");
      setStatus("error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">
          <span className="text-[var(--rose)]">GEP</span> Art — Inpaint
        </h1>
        <a
          className="btn"
          href="https://vercel.com/"
          target="_blank"
          rel="noreferrer"
        >
          Деплой на Vercel
        </a>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <section className="card space-y-4">
          <div>
            <label className="label">Изображение</label>
            <input className="input" type="file" accept="image/*" ref={imageRef} />
          </div>
          <div>
            <label className="label">Маска (белым — менять, чёрным — оставить)</label>
            <input className="input" type="file" accept="image/*" ref={maskRef} />
          </div>
          <div>
            <label className="label">Prompt</label>
            <textarea
              className="input min-h-[80px]"
              placeholder="Что дорисовать / заменить..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Negative prompt</label>
            <input
              className="input"
              placeholder="Что исключить"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Steps</label>
              <input
                className="input"
                type="number"
                min={2}
                max={50}
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value || "0"))}
              />
            </div>
            <div>
              <label className="label">Guidance</label>
              <input
                className="input"
                type="number"
                min={1}
                max={20}
                step={0.5}
                value={guidance}
                onChange={(e) => setGuidance(parseFloat(e.target.value || "0"))}
              />
            </div>
            <div>
              <label className="label">Strength</label>
              <input
                className="input"
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={strength}
                onChange={(e) => setStrength(parseFloat(e.target.value || "0"))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Seed (опционально)</label>
              <input
                className="input"
                type="number"
                placeholder="пусто = случайно"
                value={seed}
                onChange={(e) => {
                  const val = e.target.value;
                  setSeed(val === "" ? "" : Number(val));
                }}
              />
            </div>
            <div className="flex items-end">
              <button className="btn w-full" onClick={onGenerate} disabled={status === "loading"}>
                {status === "loading" ? "Генерация..." : "Сгенерировать"}
              </button>
            </div>
          </div>

          {status === "error" && (
            <p className="text-red-400">Ошибка: {error}</p>
          )}
          {status === "loading" && (
            <p className="text-white/70">Запрос отправлен… ждём ответ от Space.</p>
          )}
        </section>

        {/* Right: Preview */}
        <section className="card flex items-center justify-center min-h-[420px]">
          {outB64 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt="Result"
              className="rounded-xl max-h-[70vh]"
              src={`data:image/png;base64,${outB64}`}
            />
          ) : (
            <div className="text-center space-y-2">
              <div className="text-6xl">🎨</div>
              <p className="text-white/70">Здесь появится результат (image_base64)</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}