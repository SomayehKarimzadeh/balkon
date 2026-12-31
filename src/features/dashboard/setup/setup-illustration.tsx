"use client";
import { useEffect, useId, useRef } from "react";

/** Decorative setup illustration. Playback never indicates a real import result. */
export function SetupIllustration() {
  const sceneRef = useRef<SVGSVGElement>(null);
  const gradientId = useId();

  useEffect(() => {
    const animations: Animation[] = [];
    function animate(part: string, frames: Keyframe[], duration: number) {
      const element =
        part === "scene"
          ? sceneRef.current
          : sceneRef.current?.querySelector(`[data-part="${part}"]`);
      const animation = element?.animate(frames, {
        duration,
        iterations: Infinity,
        easing: "ease-in-out",
      });
      if (animation) animations.push(animation);
    }
    animate(
      "scene",
      [
        { transform: "perspective(450px) rotateY(-16deg) rotateZ(-4deg) translateY(0)" },
        {
          transform: "perspective(450px) rotateY(16deg) rotateZ(4deg) translateY(-5px)",
          offset: 0.5,
        },
        { transform: "perspective(450px) rotateY(-16deg) rotateZ(-4deg) translateY(0)" },
      ],
      4600,
    );
    animate(
      "building",
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-10px)", offset: 0.5 },
        { transform: "translateY(0)" },
      ],
      3400,
    );
    animate(
      "file",
      [
        { transform: "translate(2px, 2px) rotate(4deg)" },
        { transform: "translate(-8px, -18px) rotate(-8deg)", offset: 0.5 },
        { transform: "translate(2px, 2px) rotate(4deg)" },
      ],
      2800,
    );
    animate("trail", [{ strokeDashoffset: 0 }, { strokeDashoffset: -20 }], 1500);
    animate(
      "check",
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-11px)", offset: 0.5 },
        { transform: "translateY(0)" },
      ],
      2400,
    );
    animate("sparkles", [{ opacity: 0.4 }, { opacity: 1, offset: 0.5 }, { opacity: 0.4 }], 3200);

    let visible = true;
    function updatePlayback() {
      animations.forEach((animation) =>
        visible && !document.hidden ? animation.play() : animation.pause(),
      );
    }
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        updatePlayback();
      },
      { threshold: 0.2 },
    );
    if (sceneRef.current) observer.observe(sceneRef.current);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      document.removeEventListener("visibilitychange", updatePlayback);
    };
  }, []);

  return (
    <div className="flex shrink-0 flex-col items-center">
      <svg
        ref={sceneRef}
        viewBox="0 0 250 190"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="h-16 w-18 shrink-0 origin-center overflow-visible sm:h-24 sm:w-28 lg:w-32"
      >
        <defs>
          <linearGradient
            id={`${gradientId}-front`}
            x1="94"
            y1="44"
            x2="155"
            y2="164"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#295a78" />
            <stop offset="1" stopColor="#12344e" />
          </linearGradient>
          <linearGradient
            id={`${gradientId}-side`}
            x1="155"
            y1="60"
            x2="194"
            y2="150"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#0f2d45" />
            <stop offset="1" stopColor="#1d4660" />
          </linearGradient>
        </defs>
        <ellipse cx="127" cy="104" rx="103" ry="78" fill="#e6f0f3" />
        <circle cx="177" cy="46" r="24" fill="#ffead0" />
        <path d="M26 156L122 120L223 152L128 183Z" fill="#d3e2e8" />
        <ellipse cx="130" cy="165" rx="73" ry="12" fill="#b4ccd6" opacity=".55" />
        <g data-part="building">
          <path d="M82 55L140 35L141 150L83 170Z" fill={`url(#${gradientId}-front)`} />
          <path d="M140 35L184 58V170L141 150Z" fill={`url(#${gradientId}-side)`} />
          <path d="M82 55L140 35L184 58L126 79Z" fill="#4d7891" />
          <path d="M92 54L139 39L171 57L126 72Z" fill="#7596a6" />
          <path d="M126 79V176L82 155V55" stroke="#9ab4c3" strokeWidth="1.5" opacity=".6" />
          {[0, 1, 2, 3].map((row) => (
            <g key={row} transform={`translate(0 ${row * 22})`}>
              <path d="M91 70L102 66V79L91 83Z" fill={row % 2 ? "#b0d1d9" : "#ffcf83"} />
              <path d="M110 64L121 60V73L110 77Z" fill={row % 2 ? "#ffcf83" : "#b0d1d9"} />
              <path d="M150 63L160 68V80L150 75Z" fill={row === 2 ? "#ffcf83" : "#7dabbc"} />
              <path d="M167 72L176 77V89L167 84Z" fill={row % 2 ? "#7dabbc" : "#ffcf83"} />
            </g>
          ))}
          <path d="M105 142L118 138V163L105 168Z" fill="#091f34" />
          <path d="M79 158L126 180L189 171" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="file" className="origin-center [transform-box:fill-box]">
          <rect
            x="30"
            y="72"
            width="55"
            height="72"
            rx="10"
            fill="#bad2d9"
            opacity=".4"
            transform="rotate(-8 30 72)"
          />
          <path
            d="M31 69Q31 61 39 61H66L83 78V126Q83 134 75 134H39Q31 134 31 126Z"
            fill="white"
            stroke="#b4cbd4"
          />
          <path d="M66 61V72Q66 78 72 78H83" fill="#e4f0ed" />
          <rect x="40" y="87" width="35" height="29" rx="4" fill="#e2f4ec" stroke="#64a88f" />
          <path d="M51 88V115M63 88V115M41 97H74M41 106H74" stroke="#64a88f" />
          <rect x="39" y="119" width="25" height="3" rx="1.5" fill="#d5e5e9" />
        </g>
        <path
          data-part="trail"
          d="M77 54C90 23 119 17 141 24"
          stroke="#d5a750"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 6"
          pathLength="100"
        />
        <path
          d="M134 18L143 24L136 31"
          stroke="#d5a750"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g data-part="check">
          <circle cx="190" cy="132" r="23" fill="#afcfc7" opacity=".3" />
          <circle cx="190" cy="128" r="21" fill="#fff" />
          <circle cx="190" cy="128" r="16" fill="#15816a" />
          <path
            d="M182 128L187 133L198 122"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g data-part="sparkles" stroke="#d4a34b" strokeWidth="2" strokeLinecap="round">
          <path d="M38 40V48M34 44H42M211 83V91M207 87H215" />
          <circle cx="62" cy="37" r="2" fill="#d4a34b" stroke="none" />
          <circle cx="213" cy="111" r="2" fill="#70a8a0" stroke="none" />
        </g>
      </svg>
    </div>
  );
}
