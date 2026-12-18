import React, { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { formatTerm, tr } from '../data/locales';
import { REGULATIONS } from '../data/regulations';
import { parseShowdownTeam } from '../state/storage';
import {
  AppProgressStore,
  InsetTheme,
  Language,
  RotomReactionMode,
  TermDisplay,
  UserSettings,
} from '../types/calcademy';

interface SettingsScreenProps {
  settings: UserSettings;
  progress: AppProgressStore;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onImportProgress: (store: AppProgressStore) => void;
  onResetProgress: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  progress,
  onUpdateSettings,
  onImportProgress,
  onResetProgress,
}) => {
  const lang = settings.language;
  const [teamDraft, setTeamDraft] = useState(settings.myTeamText);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveTeam = () => {
    const parsed = parseShowdownTeam(teamDraft);
    onUpdateSettings({ myTeamText: teamDraft, myTeamSpecies: parsed });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ settings, progress }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calcademy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.progress?.byRegulation) {
        onImportProgress(parsed.progress);
      }
      if (parsed.settings) {
        onUpdateSettings(parsed.settings);
      }
    } catch {
      // ignore invalid file
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Regulation */}
      <section className="surface-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 8,
          }}
        >
          {tr(lang, 'regSection')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {REGULATIONS.map((reg) => {
            const active = settings.regulation === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => onUpdateSettings({ regulation: reg.id })}
                style={{
                  textAlign: 'left',
                  padding: '9px 11px',
                  borderRadius: 12,
                  border: active ? '2px solid #0A6FA0' : '1.5px solid var(--card-border)',
                  background: active ? 'rgba(10, 111, 160, 0.1)' : 'transparent',
                  color: 'var(--text-main)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>
                    Reg {reg.id} ·{' '}
                    {reg.status === 'current'
                      ? lang === 'es'
                        ? 'Actual'
                        : 'Current'
                      : lang === 'es'
                      ? 'Archivado'
                      : 'Archived'}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-sub)' }}>
                    {lang === 'es' ? reg.datesEs : reg.datesEn}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-sub)', fontWeight: 600, marginTop: 2 }}>
                  {lang === 'es' ? reg.highlightEs : reg.highlightEn}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language & Term display */}
      <section className="surface-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 8,
          }}
        >
          {tr(lang, 'langSection')} & {tr(lang, 'termSection')}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          {(['en', 'es'] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onUpdateSettings({ language: l })}
              style={{
                padding: '8px',
                borderRadius: 10,
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                border: settings.language === l ? '2px solid #0A6FA0' : '1.5px solid var(--card-border)',
                background: settings.language === l ? 'rgba(10, 111, 160, 0.1)' : 'transparent',
                color: 'var(--text-main)',
              }}
            >
              {l === 'en' ? 'English' : 'Español'}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {(
            [
              { id: 'official', en: 'Official', es: 'Oficial' },
              { id: 'mixed', en: 'Official + EN', es: 'Oficial + EN' },
              { id: 'en', en: 'EN Jargon', es: 'Jerga EN' },
            ] as { id: TermDisplay; en: string; es: string }[]
          ).map((td) => (
            <button
              key={td.id}
              type="button"
              onClick={() => onUpdateSettings({ termDisplay: td.id })}
              style={{
                padding: '7px 6px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                border:
                  settings.termDisplay === td.id
                    ? '2px solid #0A6FA0'
                    : '1.5px solid var(--card-border)',
                background:
                  settings.termDisplay === td.id ? 'rgba(10, 111, 160, 0.1)' : 'transparent',
                color: 'var(--text-main)',
              }}
            >
              {lang === 'es' ? td.es : td.en}
            </button>
          ))}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 12,
            color: 'var(--text-sub)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          Preview: {formatTerm('Tailwind', 'Viento Afín', lang, settings.termDisplay)} ·{' '}
          {formatTerm('Choice Scarf', 'Pañuelo Elección', lang, settings.termDisplay)}
        </div>
      </section>

      {/* Screen & Rotom reactions & Gameplay */}
      <section className="surface-card">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', marginBottom: 5 }}>
              {tr(lang, 'themeSection')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {(['light', 'dark'] as InsetTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ insetTheme: t })}
                  style={{
                    padding: '6px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 700,
                    border:
                      settings.insetTheme === t
                        ? '2px solid #0A6FA0'
                        : '1.5px solid var(--card-border)',
                    color: 'var(--text-main)',
                  }}
                >
                  {t === 'light' ? tr(lang, 'themeLight') : tr(lang, 'themeDark')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', marginBottom: 5 }}>
              {tr(lang, 'rotomSection')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
              {(['full', 'calm', 'off'] as RotomReactionMode[]).map((rm) => (
                <button
                  key={rm}
                  type="button"
                  onClick={() => onUpdateSettings({ rotomReactions: rm })}
                  style={{
                    padding: '6px 3px',
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 700,
                    border:
                      settings.rotomReactions === rm
                        ? '2px solid #0A6FA0'
                        : '1.5px solid var(--card-border)',
                    color: 'var(--text-main)',
                  }}
                >
                  {rm === 'full'
                    ? tr(lang, 'rotomFull')
                    : rm === 'calm'
                    ? tr(lang, 'rotomCalm')
                    : tr(lang, 'rotomOff')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => onUpdateSettings({ timerEnabled: !settings.timerEnabled })}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              border: settings.timerEnabled ? '2px solid #0E9549' : '1.5px solid var(--card-border)',
              color: 'var(--text-main)',
            }}
          >
            {tr(lang, 'timersToggle')}: {settings.timerEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              border: settings.soundEnabled ? '2px solid #0E9549' : '1.5px solid var(--card-border)',
              color: 'var(--text-main)',
            }}
          >
            {tr(lang, 'soundToggle')}: {settings.soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </section>

      {/* Bring Your Team */}
      <section className="surface-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 6,
          }}
        >
          {tr(lang, 'myTeamSection')}
        </div>
        <textarea
          value={teamDraft}
          onChange={(e) => setTeamDraft(e.target.value)}
          placeholder={tr(lang, 'myTeamPlaceholder')}
          rows={3}
          style={{
            width: '100%',
            borderRadius: 10,
            border: '1.5px solid var(--card-border)',
            background: 'var(--screen-bg)',
            color: 'var(--text-main)',
            padding: 8,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            resize: 'vertical',
          }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 6,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)' }}>
            {tr(lang, 'savedTeamCount', { count: settings.myTeamSpecies.length })}
          </span>
          <button
            type="button"
            onClick={handleSaveTeam}
            style={{
              background: '#0A6FA0',
              color: '#FFFFFF',
              padding: '6px 12px',
              borderRadius: 9,
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            {tr(lang, 'saveTeam')}
          </button>
        </div>
      </section>

      {/* Data backup */}
      <section className="surface-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 8,
          }}
        >
          {tr(lang, 'dataSection')}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            onClick={handleExport}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1.5px solid var(--card-border)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-main)',
            }}
          >
            <Download size={14} />
            <span>{tr(lang, 'exportData')}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1.5px solid var(--card-border)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-main)',
            }}
          >
            <Upload size={14} />
            <span>{tr(lang, 'importData')}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirmReset) {
              onResetProgress();
              setConfirmReset(false);
            } else {
              setConfirmReset(true);
              setTimeout(() => setConfirmReset(false), 3000);
            }
          }}
          style={{
            marginTop: 8,
            width: '100%',
            padding: '8px',
            borderRadius: 10,
            border: '1.5px solid #D1293B',
            color: '#D1293B',
            fontSize: 12,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Trash2 size={14} />
          <span>{confirmReset ? tr(lang, 'resetConfirm') : tr(lang, 'resetData')}</span>
        </button>
      </section>
    </div>
  );
};
