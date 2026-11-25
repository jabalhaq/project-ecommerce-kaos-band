'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

interface ScrollTaperSectionProps {
  children: React.ReactNode;
  sectionClassName?: string;
  containerClassName?: string;
  offset?: ScrollOffset;
  minScale?: number;
  maxRadius?: number;
  minOpacity?: number;
}

/** Wraps a homepage section so its main container scales down, rounds corners, and dims smoothly on scroll exit. */
export default function ScrollTaperSection({
  children,
  sectionClassName = 'relative px-4 sm:px-6 lg:px-8 py-20 lg:py-28 max-w-7xl mx-auto w-full border-t border-[#F4EBD9]/10',
  containerClassName = '',
  offset = ['end end', 'end 0.15'],
  minScale = 0.92,
  maxRadius = 24,
  minOpacity = 0.45,
}: ScrollTaperSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset,
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, minScale]);
  const borderRadius = useTransform(scrollYProgress, [0, 1], ['0px', `${maxRadius}px`]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, minOpacity]);

  return (
    <section ref={sectionRef} className={sectionClassName}>
      <motion.div
        style={{ scale, borderRadius, opacity }}
        className={`relative overflow-hidden origin-center will-change-transform ${containerClassName}`}
      >
        {children}
      </motion.div>
    </section>
  );
}
