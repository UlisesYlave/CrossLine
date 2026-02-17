"use client";

export function RainbowTitle() {
  const letters = "CrossLine".split("");
  const colors = [
    "text-red-500",
    "text-orange-500",
    "text-yellow-500",
    "text-green-500",
    "text-blue-500",
    "text-indigo-500",
    "text-purple-500",
    "text-pink-500",
    "text-red-500",
  ];

  return (
    <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-2 select-none">
      {letters.map((letter, index) => (
        <span
          key={index}
          className={`${colors[index % colors.length]} inline-block animate-wave drop-shadow-lg hover:scale-125 transition-transform cursor-default`}
          style={{
            animationDelay: `${index * 0.1}s`,
            textShadow: "4px 4px 0px rgba(0,0,0,0.15)",
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}
