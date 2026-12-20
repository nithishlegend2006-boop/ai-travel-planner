'use client';
import {useEffect, useRef} from 'react';
import core from '../lib/travel-core.cjs';
import ui from '../lib/travel-ui.cjs';
export default function Home(){
  const root=useRef(null);
  useEffect(()=>ui.mount(root.current, {core, api:'/api/plan', mapKey:process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY || ''}),[]);
  return <div ref={root} id="travel-app"><div className="loading-screen">Roam<span>✦</span> · Loading your next adventure…</div></div>;
}
