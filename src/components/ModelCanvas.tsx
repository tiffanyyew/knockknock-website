import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';

/** False when the browser has no 3D graphics (hardware acceleration off, or the graphics card gave up). */
function canUse3D(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the test context right away
    return !!gl;
  } catch {
    return false;
  }
}

/** Calls onLost when the graphics card drops this canvas and the browser does not bring it back. */
function LostWatcher({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const lost = () => { timer = setTimeout(onLost, 1500); };
    const restored = () => clearTimeout(timer);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      clearTimeout(timer);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [canvas, onLost]);
  return null;
}

const MAX_RESTARTS = 3;
let worked = false; // one successful check is enough for the whole visit

type Props = ComponentProps<typeof Canvas> & {
  /** Shown instead when 3D cannot run, so the space is never empty. */
  picture: ReactNode;
};

/** A 3D canvas that starts again after a graphics failure, and shows a picture where 3D cannot run at all. */
export function ModelCanvas({ picture, children, ...props }: Props) {
  const [state, setState] = useState(() => ({ restarts: 0, works: (worked ||= canUse3D()) }));
  const [restart] = useState(() => () =>
    setState(({ restarts }) => ({ restarts: restarts + 1, works: restarts < MAX_RESTARTS && canUse3D() }))
  );

  if (!state.works) return <>{picture}</>;
  return (
    <Canvas key={state.restarts} {...props}>
      {children}
      <LostWatcher onLost={restart} />
    </Canvas>
  );
}
