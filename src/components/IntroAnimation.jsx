import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';

// Transition right as the camera finishes zooming into the dark laptop screen (~5.25s),
// before the placeholder website inside the video begins fading in (~6.5s).
const TRANSITION_START_SECONDS = 5.25;
const FADE_DURATION_MS = 850;

export default function IntroAnimation({ onComplete }) {
  const videoRef = useRef(null);
  const completedRef = useRef(false);
  const transitionStartedRef = useRef(false);

  const [isMuted, setIsMuted] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (videoRef.current) {
      videoRef.current.pause();
    }
    onComplete?.();
  };

  const triggerReveal = () => {
    if (transitionStartedRef.current) return;
    transitionStartedRef.current = true;
    setIsTransitioning(true);
    setTimeout(finishIntro, FADE_DURATION_MS);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let rafId = null;

    const checkFrame = () => {
      if (video && !transitionStartedRef.current) {
        if (video.currentTime >= TRANSITION_START_SECONDS) {
          triggerReveal();
          return;
        }
      }
      if (!completedRef.current) {
        rafId = requestAnimationFrame(checkFrame);
      }
    };

    const startPlayback = async () => {
      try {
        video.muted = true;
        await video.play();
        rafId = requestAnimationFrame(checkFrame);
      } catch {
        // If browser blocks even muted autoplay, reveal the website immediately
        triggerReveal();
      }
    };

    startPlayback();

    // Safety fallback if video stalls or fails to buffer within 10s
    const safetyTimer = setTimeout(() => {
      if (!transitionStartedRef.current) {
        triggerReveal();
      }
    }, 10000);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(safetyTimer);
    };
  }, []);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="intro-overlay"
        initial={{ opacity: 1 }}
        animate={{
          opacity: isTransitioning ? 0 : 1,
          scale: isTransitioning ? 1.08 : 1,
        }}
        transition={{ duration: FADE_DURATION_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-[100] bg-[#040714] overflow-hidden select-none"
      >
        <video
          ref={videoRef}
          src="/intro-animation.mp4"
          autoPlay
          muted={isMuted}
          playsInline
          preload="auto"
          onEnded={triggerReveal}
          onError={triggerReveal}
          className="w-full h-full object-cover"
        />

        {/* Subtle dark vignette + glow sweep as the laptop screen powers on into the real site */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: isTransitioning ? 0.9 : 0 }}
          transition={{ duration: 0.55 }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(203,60,255,0.28)_0%,rgba(0,194,255,0.16)_38%,rgba(8,16,40,0.92)_100%)]"
        />

        {/* Bottom-right Controls: Sound Toggle + Skip Intro */}
        {!isTransitioning && (
          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleMute}
              className="px-3.5 py-2 rounded-xl bg-[#081028]/80 hover:bg-[#0B1739] border border-[#243773] text-xs font-semibold text-[#AEB9E1] hover:text-white backdrop-blur-md inline-flex items-center gap-1.5 transition-colors"
              aria-label={isMuted ? 'Unmute intro video' : 'Mute intro video'}
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#00C2FF]" />}
              {isMuted ? 'Sound Off' : 'Sound On'}
            </button>

            <button
              type="button"
              onClick={triggerReveal}
              className="px-4 py-2 rounded-xl bg-[#081028]/85 hover:bg-[#CB3CFF]/25 border border-[#CB3CFF]/45 text-xs font-semibold text-white backdrop-blur-md inline-flex items-center gap-1.5 transition-all"
            >
              Skip Intro
              <SkipForward className="h-3.5 w-3.5 text-[#CB3CFF]" />
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
