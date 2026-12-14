import {useEffect} from "react";
import {useStore} from "@nanostores/react"
import type {HeroActionButtonProps} from "../../_types/RootPageViews.ts"
import {viewIndex} from "../../components/store/rootLayoutStore.ts"
import {directions} from "../../components/store/lineDecoratorStore"
import arknightsConfig from "../../../arknights.config.tsx";
import PortraitBottomGradientMask from "../../components/PortraitBottomGradientMask";
import {readyToTouch} from "../../components/store/rootLayoutStore.ts"
import HomeVideo from "./components/HomeVideo";
import "./Home.css";

function HeroActionButton({icon, label, subLabel, target, href, className}: HeroActionButtonProps) {
    return <a target={target ?? "_blank"} href={href}
              className={`w-[10.5rem] portrait:w-[15.125rem] h-[3rem] portrait:h-[4.5rem] no-underline border-[1px] border-solid rounded pl-4 flex items-center transition-[border-color] duration-300 ${className ?? ""}`.trim()}>
        <div className="w-[1.5rem] portrait:w-[3rem] flex-none mr-3">{icon}</div>
        <div className="whitespace-nowrap leading-[1.4]">
            <div className="text-[.875rem] portrait:text-[1.25rem]">{label}</div>
            <div className="text-[.75rem] portrait:text-[1rem]">{subLabel}</div>
        </div>
    </a>
}

export default function Index() {
    const {title, subtitle, url, copyright} = arknightsConfig.rootPage.INDEX
    const $viewIndex = useStore(viewIndex)
    const $readyToTouch = useStore(readyToTouch)
    const active = $viewIndex === 0 && $readyToTouch;

    useEffect(() => {
        if (active) directions.set({top: false, right: true, bottom: true, left: false});
    }, [active]);

    return <div className="home-view w-[100vw] max-w-[180rem] h-full absolute inset-0 z-[2]">
        <HomeVideo active={active} />
        <PortraitBottomGradientMask/>
        <div className="home-mobile-heading">
            <p>THE ARK FROM THE NINTH EDGE</p>
            <h1><span>{title?.split(':')[0]}</span><span>:{title?.split(':').slice(1).join(':')}</span></h1>
            <div>第九边缘 · 方舟</div>
        </div>
        <div className={"home-title absolute left-[4.5rem] portrait:left-[2rem] bottom-[2.75rem] portrait:bottom-[3rem] transition-transform duration-1000 "
            + (active ? "translate-y-0" : "translate-y-[11.5rem]")}>
            <div className={"flex"}>
                <div className={"leading-[.75] text-[5.5rem] portrait:text-[2.375rem] font-n15eUltraBold"
                    + " mr-[2rem] portrait:mr-[1rem]"}>{title ?? ""}</div>
                <div className={"flex flex-col font-n15eMedium"}>
                    <div className={"text-[1.125rem] portrait:text-[.5rem]"}>{subtitle ?? ""}</div>
                    <div className={"text-[.875rem] portrait:text-[.375rem]"}>{url ?? ""}</div>
                    <div className={"w-[6rem] h-px bg-white mt-auto"}/>
                </div>
            </div>
            <div className="w-[7.875rem] portrait:w-[7.25rem] mt-[2.5rem] portrait:mt-[9.375rem]">{copyright}</div>
        </div>
        <div
            className="hero-actions absolute right-[3rem] portrait:left-[2rem] bottom-[12.75rem] portrait:bottom-[19.5rem] space-y-3 portrait:space-y-5">{
            arknightsConfig?.rootPage?.INDEX?.heroActions.map((props, index) =>
                <HeroActionButton key={index} {...props} />)
        }</div>
        <div className="home-mobile-footer">
            <span>© SCHNIE</span>
            <a href="#information" target="_self">向上滑动探索</a>
        </div>
    </div>
}
