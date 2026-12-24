import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";
import "./inauguration.css";

const SESSION_KEY = "mahamana-inauguration-revealed";

export default function InaugurationReveal() {
  const { t } = useTranslation();
  const location = useLocation();
  const audioRef = useRef(null);
  const [opened, setOpened] = useState(() => {
    try { return window.sessionStorage.getItem(SESSION_KEY) === "yes"; }
    catch { return false; }
  });
  const [opening, setOpening] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [showMusic, setShowMusic] = useState(opened);
  const onHome = location.pathname === "/";
  const curtainVisible = onHome && !opened;

  useEffect(() => {
    if (opened && audioRef.current) audioRef.current.play().catch(() => setMusicEnabled(false));
    // Only attempt automatic playback on the first render after a refresh.
    // Browsers may require another user gesture; the visible button then starts it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unveil = () => {
    if (opening) return;
    setOpening(true);
    setShowMusic(true);
    if (musicEnabled && audioRef.current) {
      audioRef.current.volume = 0.7;
      audioRef.current.play().catch(() => {});
    }
    window.setTimeout(() => {
      setOpened(true);
      try { window.sessionStorage.setItem(SESSION_KEY, "yes"); } catch {}
    }, 2100);
  };

  const toggleMusic = () => {
    if (musicEnabled) audioRef.current?.pause();
    else audioRef.current?.play().catch(() => {});
    setMusicEnabled(!musicEnabled);
  };

  return <>
    <audio ref={audioRef} src="/audio/prayag-putra-ko-kashi-pyaraa.mp3" loop preload="none" />
    {curtainVisible && <div className={`inauguration ${opening ? "inauguration--open" : ""}`} onClick={unveil}>
      <div className="inauguration__curtain inauguration__curtain--left" />
      <div className="inauguration__curtain inauguration__curtain--right" />
      <div className="inauguration__ornament" aria-hidden="true">✦</div>
      <button className="inauguration__plaque" type="button" aria-label={t("ui.inaugurationAction")} onClick={(event) => { event.stopPropagation(); unveil(); }} disabled={opening}>
        <span className="inauguration__eyebrow">{t("ui.inaugurationDate")}</span>
        <strong>{t("ui.inaugurationTitle")}</strong>
        <span className="inauguration__action"><span className="inauguration__credit-intro">Design and Develop by</span> <b>Sumirayan Design</b></span>
      </button>
      {opening && <div className="inauguration__celebration" aria-hidden="true">
        {Array.from({ length: 48 }, (_, i) => <i key={i} style={{ "--i": i, "--angle": `${i * 137.5}deg`, "--distance": `${90 + (i % 7) * 35}px`, "--delay": `${(i % 6) * 0.08}s` }} />)}
      </div>}
    </div>}
    {showMusic && <button type="button" className="inauguration__sound" onClick={toggleMusic} title={t(musicEnabled ? "ui.musicOn" : "ui.musicOff")} aria-label={t(musicEnabled ? "ui.musicOn" : "ui.musicOff")}>{musicEnabled ? <Volume2 size={21} /> : <VolumeX size={21} />}</button>}
  </>;
}
