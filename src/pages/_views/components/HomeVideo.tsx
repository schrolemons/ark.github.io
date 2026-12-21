import {useEffect, useRef, useState} from 'react';
import {useStore} from '@nanostores/react';
import {identity, identityDialogOpen} from '../../../components/store/identityStore';
import {isNavMenuOpen, isOwnerInfoOpen} from '../../../components/store/rootLayoutStore';

const base = '/videos/PV04_landscape/';
const original = base + 'PV04_landscape.m3u8';
const enhanced = base + 'hero.mp4';
const mobile = base + 'hero-mobile.mp4';
const motionQuery = '(prefers-reduced-motion: reduce)';

export default function HomeVideo({active}: {active: boolean}) {
    const video = useRef<HTMLVideoElement>(null);
    const user = useStore(identity);
    const dialog = useStore(identityDialogOpen);
    const menu = useStore(isNavMenuOpen);
    const passport = useStore(isOwnerInfoOpen);
    const [paused, setPaused] = useState(() => matchMedia(motionQuery).matches);
    const [visible, setVisible] = useState(!document.hidden);
    const [source, setSource] = useState<'original' | 'enhanced' | 'mobile' | 'failed'>();
    const [ready, setReady] = useState(false);
    const playing = active && user && !dialog && !menu && !passport && visible && !paused;

    useEffect(() => {
        const query = matchMedia(motionQuery);
        const preference = () => setPaused(query.matches);
        const visibility = () => setVisible(!document.hidden);
        query.addEventListener('change', preference);
        document.addEventListener('visibilitychange', visibility);
        return () => {
            query.removeEventListener('change', preference);
            document.removeEventListener('visibilitychange', visibility);
        };
    }, []);

    // Choose once at first playback. Avoid loading both streams when resizing or switching tabs.
    useEffect(() => {
        if (!playing || source) return;
        const large = matchMedia('(min-width: 1025px) and (orientation: landscape)').matches &&
            (innerWidth * devicePixelRatio > 2560 || innerHeight * devicePixelRatio > 1096);
        const compact = matchMedia('(max-width: 1024px)').matches;
        setSource(compact ? 'mobile' : large ? 'original' : 'enhanced');
    }, [playing, source]);

    useEffect(() => {
        const el = video.current;
        if (!el || !source || source === 'failed') return;
        let cancelled = false;
        let player: import('hls.js').default | undefined;
        const fallback = () => {
            if (cancelled) return;
            setReady(false);
            setSource(source === 'enhanced' ? 'failed' : 'enhanced');
        };
        el.addEventListener('error', fallback);
        if (source !== 'original') {
            el.src = source === 'mobile' ? mobile : enhanced;
        } else {
            import('hls.js').then(({default: Hls}) => {
                if (cancelled) return;
                if (!Hls.isSupported()) {
                    if (el.canPlayType('application/vnd.apple.mpegurl')) el.src = original;
                    else fallback();
                    return;
                }
                player = new Hls();
                player.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) fallback(); });
                player.loadSource(original);
                player.attachMedia(el);
            }).catch(fallback);
        }
        return () => {
            cancelled = true;
            el.removeEventListener('error', fallback);
            player?.destroy();
            el.removeAttribute('src');
            el.load();
        };
    }, [source]);

    useEffect(() => {
        const el = video.current;
        if (!el || !source || source === 'failed') return;
        if (!playing) { el.pause(); return; }
        const play = () => el.play().catch(error => {
            if (error.name === 'NotAllowedError') setPaused(true);
        });
        if (el.readyState >= 2) play();
        else el.addEventListener('loadeddata', play);
        return () => el.removeEventListener('loadeddata', play);
    }, [playing, source]);

    return <>
        <div className="w-full h-full absolute top-0 left-0 bg-index bg-center bg-cover bg-no-repeat">
            <video ref={video} muted loop playsInline aria-hidden="true"
                onLoadedData={() => setReady(true)}
                className={`w-full h-full object-cover transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
        </div>
        {source !== 'failed' && <button className="home-playback" type="button" onClick={() => setPaused(!paused)}
            aria-label={paused ? '播放背景视频' : '暂停背景视频'}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={paused ? 'M3 1L15 8L3 15Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'} />
            </svg>
        </button>}
    </>;
}
