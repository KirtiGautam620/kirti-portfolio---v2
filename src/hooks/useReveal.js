import { useEffect, useRef, useState } from "react";

/* Attach the returned ref to an element; `on` flips true the first time
   it scrolls into view. Used by Section for the fade-up. */
export default function useReveal() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          o.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);

  return [ref, on];
}
