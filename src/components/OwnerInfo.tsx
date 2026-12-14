import {useLayoutEffect, useRef, useState} from "react";
import {useStore} from "@nanostores/react";
import config from "../../arknights.config";
import {isOwnerInfoOpen} from "./store/rootLayoutStore";
import {identity, identityDialogOpen} from "./store/identityStore";
import {specialIdentity} from "../utils/identity";
import {IconPlayBtn} from "./SvgIcons";
import "./OwnerInfo.css";

const owner = config.navbar.ownerInfo;

function PassportFilm() {
    const [playing, setPlaying] = useState(false);
    const [ready, setReady] = useState(false);
    const video = owner.video;
    if (!video) return null;

    return <div className="passport-video">
        <div className="passport-video-stage">
            {playing ? <iframe title={video.title}
                src={`https://player.bilibili.com/player.html?bvid=${encodeURIComponent(video.bvid)}&page=1&autoplay=1&high_quality=1`}
                onLoad={() => setReady(true)} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                : <button type="button" aria-label={`播放${video.title}`} onClick={() => setPlaying(true)}>
                    <IconPlayBtn className="passport-play" aria-hidden="true" />
                </button>}
            {playing && !ready && <div className="passport-video-loading" role="status">正在加载视频…</div>}
        </div>
        <div className="passport-video-caption">
            <span>{video.title}</span>
            <a href={`https://www.bilibili.com/video/${video.bvid}`} target="_blank" rel="noreferrer"
               aria-label="在哔哩哔哩观看视频">站外观看<span aria-hidden="true">↗</span></a>
        </div>
    </div>;
}

export default function OwnerInfo() {
    const open = useStore(isOwnerInfoOpen);
    const choosing = useStore(identityDialogOpen);
    const user = useStore(identity);
    const member = user?.kind === 'member' ? user : null;
    const special = member && specialIdentity(member.name);
    const name = special?.name ?? member?.name ?? '游客';
    const portrait = special && config.rootPage.OPERATOR.data.find(item => item.cnName === special.name);
    const panel = useRef<HTMLDialogElement>(null);
    const close = () => isOwnerInfoOpen.set(false);

    // Native modality keeps focus inside the pass and restores the trigger on close.
    useLayoutEffect(() => {
        const dialog = panel.current;
        if (!open || !dialog) return;
        if (choosing) { isOwnerInfoOpen.set(false); return; }
        dialog.showModal();
        dialog.scrollTop = 0;
        return () => dialog.close();
    }, [open, choosing]);

    return <dialog id="owner-passport" ref={panel} className="owner-overlay" aria-labelledby="passport-title"
        onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
        {open && <div className="owner-scene">
            <section className="owner-passport">
                <div className="passport-card">
                    <header className="passport-header">
                        <div>
                            <h2 id="passport-title">个人通行证</h2>
                            <span className="passport-label">PERSONAL PASS</span>
                        </div>
                        <img src="/images/logo.png" alt="SCHNIE" />
                        <button type="button" className="passport-close" aria-label="关闭个人通行证" onClick={close}>
                            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.4">
                                <path d="M3 3l14 14M3 17 17 3" />
                            </svg>
                        </button>
                    </header>
                    <div className="passport-holder">
                        <div className="passport-photo" data-portrait={portrait?.id}>
                            <img className="passport-emblem" alt="" src={portrait?.portrait ?? '/images/passport.png'} />
                        </div>
                        <div className="passport-fields">
                            <span className="passport-field-label">持证人</span>
                            <div className="passport-name" data-long={name.length > 16}>
                                <strong dir="auto">{name}</strong>
                                {special && <small>{special.english}</small>}
                            </div>
                            <p>{special?.signature ?? owner.slogan}</p>
                        </div>
                    </div>
                    <div className="passport-stub">
                        <div>
                            <div className="passport-barcode" aria-hidden="true" />
                            <span>SCHNIE:ARK</span>
                        </div>
                        <div className="passport-type">
                            {special?.code && <span className="passport-code">{special.code}</span>}
                            {special ? 'OPERATOR' : member ? 'VISITOR' : 'GUEST'}
                        </div>
                    </div>
                </div>
                <nav className="passport-links" aria-label="个人链接">
                    {owner.footerLinks?.map(({label, url, portraitHidden}) =>
                        <a key={url} href={url} target="_blank" rel="noreferrer"
                           className={portraitHidden ? "portrait-hidden" : undefined}>
                            {label}<span aria-hidden="true">↗</span>
                        </a>)}
                    <button type="button" className="identity-switch" onClick={() => {
                        close();
                        identityDialogOpen.set(true);
                    }}>
                        {member ? '切换身份' : '登录'}
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
                            <path d="M1 5h13l-3.5-3.5M15 11H2l3.5 3.5" />
                        </svg>
                    </button>
                </nav>
            </section>
            <PassportFilm />
        </div>}
    </dialog>;
}
