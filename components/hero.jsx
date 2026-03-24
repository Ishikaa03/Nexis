"use client";

import React, { useRef, useEffect, useState } from 'react'
import Link from 'next/link';
import Image from 'next/image';

// Cubic bezier easing function for smooth interpolation
const cubicBezier = (t, p0, p1, p2, p3) => {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
};

// Ease-out-cubic for cinematic feel
const easeOutCubic = (t) => {
  return 1 - Math.pow(1 - t, 3);
};

const HeroSection = () => {
    const imageRef = useRef();
    const [transform, setTransform] = useState({
      rotateX: 15,
      translateY: 0,
    });
    const scrollStateRef = useRef({ lastScrollY: 0, rafId: null });

    useEffect(() => {
        const THRESHOLD = 100;
        const MAX_SCROLL = 300; // Animation completes by this scroll point
        const INITIAL_ROTATE = 15;
        const FINAL_ROTATE = 0;

        const handleScroll = () => {
            const scrollY = window.scrollY;
            const imageElement = imageRef.current;

            if (!imageElement) return;

            // Cancel previous RAF
            if (scrollStateRef.current.rafId) {
                cancelAnimationFrame(scrollStateRef.current.rafId);
            }

            scrollStateRef.current.rafId = requestAnimationFrame(() => {
                // Calculate normalized progress (0 to 1)
                if (scrollY < THRESHOLD) {
                    // Before threshold, stay at initial state
                    setTransform({
                        rotateX: INITIAL_ROTATE,
                        translateY: 0,
                    });
                } else {
                    // Between threshold and max scroll, interpolate
                    const progress = Math.min((scrollY - THRESHOLD) / (MAX_SCROLL - THRESHOLD), 1);
                    
                    // Apply easing for smooth motion
                    const easedProgress = easeOutCubic(progress);

                    // Interpolate values
                    const rotateX = INITIAL_ROTATE + (FINAL_ROTATE - INITIAL_ROTATE) * easedProgress;
                    const translateY = 40 * easedProgress;

                    setTransform({
                        rotateX,
                        translateY,
                    });
                }
            });
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (scrollStateRef.current.rafId) {
                cancelAnimationFrame(scrollStateRef.current.rafId);
            }
        };
    }, []);

  return (
    <div className='pb-20 px-4'>
        <div className='container mx-auto text-center'>
            <h1 className="text-5xl md:text-8xl lg:text-[105px] pb-6 gradient-title">
                Manage Your Finances <br/>
                 with Intelligence
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                An AI-powered financial management platform that helps you track,analyze and optimize your spending with real-time insights.
            </p>
            <div className="flex justify-center">
                <Link href="/dashboard" >
                    <button size="lg" className="bg-black text-amber-50 px-4 rounded-lg py-2 text-lg font-semibold hover:bg-gray-800 transition">
                        Get Started
                    </button>
                </Link>

            </div>
            <div className="hero-image-wrapper" ref={imageRef}>
             <div 
                className="hero-image"
                style={{
                    transform: `translate3d(0, ${transform.translateY}px, 0) rotateX(${transform.rotateX}deg)`,
                }}
             >
                <Image
                    src="/banner2.png"
                    width={1280}
                    height={720}
                    alt="Dashboard Banner"
                    className='rounded-lg shadow-2xl border mx-auto'
                    priority
                /> 
             </div>
            </div>
        </div>

    </div>
  )
}

export default HeroSection;

