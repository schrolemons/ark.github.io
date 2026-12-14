import React, {useEffect, useRef, useState} from "react";
import {IconSocial, IconSound, IconUser} from "../SvgIcons";
import {useStore} from "@nanostores/react";
import {isOwnerInfoOpen} from "../store/rootLayoutStore.ts";
import arknightsConfig from "../../../arknights.config";
import {identity} from "../store/identityStore";
import {specialIdentity} from "../../utils/identity";
import {copyCurrentLink} from "../../utils/clipboard";

const ActiveColor = "#ffd700"
const InactiveColor = "#c4c2c2"
const BoxClassName: React.ComponentProps<"div">["className"] =
    "h-4/5 m-auto relative flex flex-auto items-center justify-center cursor-pointer transition duration-300"
const SvgClassName: React.ComponentProps<"svg">["className"] = "w-auto h-[2.25rem] pointer-events-none"

// Sharing is an independent header action, separate from the removed Toolbox.
export function Share() {
    const [message, setMessage] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(timer.current), []);
    const handleCopy = async () => {
        const copied = await copyCurrentLink();
        setMessage(copied ? '链接复制成功' : '复制失败，请复制地址栏链接');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(''), 2400);
    };
    return <div className={BoxClassName}>
        <button type="button" aria-label="复制当前网页链接"
                className="w-full h-full flex items-center justify-center" onClick={handleCopy}>
            <IconSocial className={SvgClassName} style={{color: message ? ActiveColor : InactiveColor}}/>
        </button>
        {message && <div role="status" aria-live="polite"
            className="absolute top-[calc(100%+1rem)] right-0 z-[60] flex items-center gap-3 px-5 py-3 border-l-2 border-ark-gold bg-[#171717]/95 text-[#dedede] font-benderRegular text-[clamp(12px,1rem,16px)] tracking-wider whitespace-nowrap pointer-events-none shadow-[0_6px_24px_rgba(0,0,0,0.35)]"
            style={{ clipPath: 'polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 0 100%)' }}>
            <svg className="w-[1.1em] h-[1.1em] text-ark-gold" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d={message === '链接复制成功' ? 'M4 10l4 4 8-8' : 'M10 4v7m0 3v2'} stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            {message}
        </div>}
    </div>;
}

export function Sound() {
    const [active, setActive] = useState(arknightsConfig?.bgm?.autoplay ?? false)
    const audioRef = useRef<HTMLAudioElement>(null);
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        let cancelled = false;
        if (active) {
            if (audio.paused) audio.volume = 0;
            audio.play().catch(() => { if (!cancelled) setActive(false); });
        } else if (audio.paused) return;

        const timer = window.setInterval(() => {
            audio.volume = Math.max(0, Math.min(1, audio.volume + (active ? .25 : -.25)));
            if (audio.volume === (active ? 1 : 0)) {
                window.clearInterval(timer);
                if (!active) audio.pause();
            }
        }, 100);
        return () => { cancelled = true; window.clearInterval(timer); };
    }, [active]);

    return <button type="button" className={BoxClassName} aria-label="背景音乐" aria-pressed={active}
        onClick={() => setActive(value => !value)}>
        <IconSound className={SvgClassName} style={{
            color: active ? ActiveColor : InactiveColor,
            transition: "transform .3s",
            transform: `scaleY(${active ? 1 : .5})`,
        }}/>
        <audio preload="none" ref={audioRef} src={arknightsConfig?.bgm?.src ?? `${import.meta.env.BASE_URL}audios/bgm.mp3`} loop={arknightsConfig?.bgm?.loop ?? false}/>
    </button>
}

export function Nickname() {
    const user = useStore(identity);
    if (user?.kind !== 'member') return null;
    const special = specialIdentity(user.name);
    return <button type="button" className="passport-nickname" data-special={Boolean(special)}
        aria-haspopup="dialog" aria-controls="owner-passport" aria-description="打开个人通行证"
        onClick={() => isOwnerInfoOpen.set(true)}>
        {!special && <span>同行者</span>}
        <strong dir="auto">{special?.name ?? user.name}</strong>
        {special && <small>{special.english}</small>}
    </button>
}

export function OwnerInfo() {
    const open = useStore(isOwnerInfoOpen);
    return <button type="button" aria-label="打开个人通行证" aria-haspopup="dialog"
        aria-expanded={open} aria-controls="owner-passport" className={BoxClassName}
        onClick={() => isOwnerInfoOpen.set(true)}>
        <IconUser className={SvgClassName} style={{color: open ? ActiveColor : InactiveColor}} aria-hidden="true" />
    </button>
}
