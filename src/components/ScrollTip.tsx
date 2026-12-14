import {useStore} from "@nanostores/react";
import {viewIndex, isScrollLocked} from "./store/rootLayoutStore";
import {IconArrow} from "./SvgIcons";
import config from "../../arknights.config";

export default function ScrollTip() {
    const index = useStore(viewIndex);
    const locked = useStore(isScrollLocked);
    const next = config.navbar.items[index + 1];
    if (!next || locked) return null;

    return <a target="_self" href={next.href} aria-label={`下一页，${next.subtitle}`}
        className={`scroll-tip absolute left-1/2 bottom-[2.8rem] -translate-x-1/2 z-[4] flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors hover:text-ark-gold drop-shadow-md ${index === 0 ? 'text-ark-gold' : 'text-white/70'}`}>
        <span className="text-[.75rem] font-n15eMedium">SCROLL</span>
        <span className="motion-safe:animate-downHide"><IconArrow aria-hidden="true" className="w-[1.25rem] -my-[.5rem] rotate-90" /></span>
    </a>;
}
