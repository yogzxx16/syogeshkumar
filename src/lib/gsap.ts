import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';

let registered = false;

export function ensureGsapPlugins(): void {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);
  registered = true;
}

ensureGsapPlugins();

export { gsap, ScrollTrigger, Flip, useGSAP };
