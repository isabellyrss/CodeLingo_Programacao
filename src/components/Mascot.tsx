import React, { useState, useEffect } from "react";
import { motion } from "motion/react";

export type MascotEmotion = "happy" | "sad" | "thinking" | "excited" | "neutral";

interface MascotProps {
  emotion: MascotEmotion;
  size?: number;
}

export default function Mascot({ emotion, size = 120 }: MascotProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Define custom colors for Loti - A sweet purple programming axolotl!
  const mainColor = "#c084fc"; // soft light-purple/lavender
  const secondaryColor = "#a855f7"; // vibrant purple body parts
  const shadowColor = "#7e22ce"; // deep violet base shadow
  const bellyColor = "#f3e8ff"; // lighter purple underbelly
  const gillColor = "#f472b6"; // bright beautiful pink gills
  const gillAccent = "#ec4899"; // deep hot-pink gills core

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const randomBlink = () => {
      setIsBlinking(true);
      setTimeout(() => {
        setIsBlinking(false);
      }, 160);

      const nextDelay = Math.random() * 4000 + 2500; // blink every 2.5 to 6.5 seconds
      timeoutId = setTimeout(randomBlink, nextDelay);
    };

    // First blink
    timeoutId = setTimeout(randomBlink, 3000);

    return () => clearTimeout(timeoutId);
  }, []);
  
  // Custom states based on emotion
  const getEyes = () => {
    if (isBlinking && emotion !== "sad") {
      return (
        <>
          {/* Animated blinking closed eyes */}
          <path d="M42,56 Q49,58 56,56" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M84,56 Q91,58 98,56" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        </>
      );
    }

    switch (emotion) {
      case "happy":
        return (
          <>
            {/* Happy laughing curves */}
            <path d="M43,56 Q49,47 55,56" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M85,56 Q91,47 97,56" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          </>
        );
      case "sad":
        return (
          <>
            {/* Sad downturned curves */}
            <path d="M43,57 Q49,63 55,57" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M85,57 Q91,63 97,57" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            {/* Floating teardrop */}
            <motion.path 
              d="M40,68 Q44,76 40,76 Q36,76 40,68 Z" 
              fill="#38bdf8" 
              animate={{ y: [0, 6, 0], opacity: [0.8, 1, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          </>
        );
      case "thinking":
        return (
          <>
            {/* One squinted eye, one curious dot eye */}
            <circle cx="49" cy="56" r="6" fill="#1e1b4b" />
            <circle cx="47" cy="54" r="2" fill="#ffffff" />
            <path d="M85,57 Q91,51 97,57" stroke="#1e1b4b" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Confused eyebrow */}
            <path d="M81,45 L95,41" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M43,43 L55,45" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case "excited":
        return (
          <>
            {/* Shiny gold star sparkles in eyes! */}
            <path d="M43,56 L49,48 L55,56 L49,64 Z" fill="#eab308" />
            <path d="M85,56 L91,48 L97,56 L91,64 Z" fill="#eab308" />
          </>
        );
      case "neutral":
      default:
        return (
          <>
            <circle cx="49" cy="56" r="7" fill="#1e1b4b" />
            <circle cx="91" cy="56" r="7" fill="#1e1b4b" />
            <circle cx="47" cy="53" r="2.5" fill="#ffffff" />
            <circle cx="89" cy="53" r="2.5" fill="#ffffff" />
          </>
        );
    }
  };

  const getMouth = () => {
    switch (emotion) {
      case "happy":
      case "excited":
        return (
          <>
            {/* Joyful open mouth showing tongue */}
            <path d="M64,62 Q70,72 76,62" fill="#ef4444" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M67,65 Q70,70 73,65" fill="#fda4af" />
          </>
        );
      case "sad":
        return (
          <path d="M65,66 Q70,61 75,66" stroke="#1e1b4b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        );
      case "thinking":
        return (
          <path d="M66,64 L74,64" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
        );
      default:
        return (
          <path d="M65,62 Q70,68 75,62" stroke="#1e1b4b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        );
    }
  };

  const getAvatarAnimation = () => {
    switch (emotion) {
      case "excited":
        return {
          y: [0, -12, 0, -8, 0],
          rotate: [0, -3, 3, -3, 0],
        };
      case "thinking":
        return {
          rotate: [0, 2, -2, 2, 0],
          y: [0, -2, 0],
        };
      case "sad":
        return {
          y: [0, 4, 0],
          scaleY: [1, 0.96, 1],
        };
      case "happy":
        return {
          scale: [1, 1.05, 1],
          y: [0, -4, 0],
        };
      default:
        return {
          y: [0, -2, 0],
        };
    }
  };

  return (
    <div className="flex flex-col items-center justify-center select-none" id="mascot-wrapper">
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={getAvatarAnimation()}
        transition={{
          duration: emotion === "excited" ? 0.8 : 3,
          repeat: emotion === "excited" ? 1 : Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Soft ground shadow */}
        <ellipse cx="70" cy="130" rx="42" ry="8" fill="#1e1b4b" fillOpacity="0.25" />

        {/* Tail Fin behind the body */}
        <path d="M85,100 C110,105 125,124 105,124 Q95,124 90,112" fill={gillColor} opacity="0.8" />
        <path d="M82,102 C100,106 112,118 96,118" fill={secondaryColor} />

        {/* GILLS (Left side - 3 pink wiggling feelers) */}
        <motion.g
          animate={emotion === "excited" ? { rotate: [-5, 5, -5] } : { rotate: [-1, 1, -1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          {/* Upper Left Gill */}
          <path d="M36,46 Q16,34 22,50 Q28,52 36,52" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
          {/* Middle Left Gill */}
          <path d="M31,60 Q8,55 16,68 Q24,67 31,64" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
          {/* Lower Left Gill */}
          <path d="M34,74 Q14,78 20,88 Q28,84 34,79" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
        </motion.g>

        {/* GILLS (Right side - 3 pink wiggling feelers) */}
        <motion.g
          animate={emotion === "excited" ? { rotate: [5, -5, 5] } : { rotate: [1, -1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          {/* Upper Right Gill */}
          <path d="M104,46 Q124,34 118,50 Q112,52 104,52" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
          {/* Middle Right Gill */}
          <path d="M109,60 Q132,55 124,68 Q116,67 109,64" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
          {/* Lower Right Gill */}
          <path d="M106,74 Q126,78 120,88 Q112,84 106,79" fill={gillColor} stroke={gillAccent} strokeWidth="1.5" />
        </motion.g>

        {/* Chubby Axolotl Body */}
        <rect x="40" y="74" width="60" height="46" rx="23" fill={secondaryColor} />
        <rect x="42" y="76" width="56" height="42" rx="21" fill={mainColor} />

        {/* Lighter Underbelly */}
        <ellipse cx="70" cy="98" rx="20" ry="15" fill={bellyColor} />
        {/* Tiny digital tech node inside the belly (< > programmer lines) */}
        <path d="M64,96 L68,98 L64,100" stroke={secondaryColor} strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M76,96 L72,98 L76,100" stroke={secondaryColor} strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Wiggling Front Hands/Paws */}
        <motion.path 
          d="M42,88 Q26,90, 31,98 Q38,98 42,92" 
          fill={mainColor} 
          animate={emotion === "excited" ? { rotate: [0, -20, 0] } : {}}
          transition={{ repeat: Infinity, duration: 0.5 }}
        />
        <motion.path 
          d="M98,88 Q114,90, 109,98 Q102,98 98,92" 
          fill={mainColor} 
          animate={emotion === "excited" ? { rotate: [0, 20, 0] } : {}}
          transition={{ repeat: Infinity, duration: 0.5 }}
        />

        {/* Sitting Back Feet */}
        <path d="M48,118 Q40,126 52,126 Q58,121 54,118" fill={secondaryColor} />
        <path d="M92,118 Q100,126 88,126 Q82,121 86,118" fill={secondaryColor} />

        {/* Wide Chubby Head */}
        <ellipse cx="70" cy="58" rx="42" ry="30" fill={mainColor} />
        <ellipse cx="70" cy="60" rx="38" ry="26" fill={mainColor} />

        {/* Adorable Cheeks Blush */}
        <ellipse cx="41" cy="65" rx="6" ry="3" fill="#f472b6" opacity="0.65" />
        <ellipse cx="99" cy="65" rx="6" ry="3" fill="#f472b6" opacity="0.65" />

        {/* Sleek Black Coder Glasses */}
        <rect x="32" y="44" width="34" height="25" rx="8" stroke="#12131a" strokeWidth="3.5" fill="#f8fafc" fillOpacity="0.3" id="left-glass" />
        <rect x="74" y="44" width="34" height="25" rx="8" stroke="#12131a" strokeWidth="3.5" fill="#f8fafc" fillOpacity="0.3" id="right-glass" />
        <line x1="66" y1="53" x2="74" y2="53" stroke="#12131a" strokeWidth="3.5" strokeLinecap="round" />

        {/* Eyes based on current emotion */}
        {getEyes()}

        {/* Eternal Axolotl cute mouth */}
        {getMouth()}
      </motion.svg>
    </div>
  );
}

