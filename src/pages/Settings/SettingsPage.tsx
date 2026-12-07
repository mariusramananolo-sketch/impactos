import React, { useState } from 'react';
import { Moon, RotateCcw, Save, ShieldAlert, Sun } from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { UserAvatar } from '../../components/navigation/Sidebar';
import { useImpact } from '../../context/ImpactContext';
import { AppSettings } from '../../types';

const SIMULATED_ROLES: AppSettings['simulatedRoleView'][] = [
  'Responsable des programmes',
  'Chargé de suivi-évaluation',
  'Conseiller terrain',
  'Direction',
];

export const SettingsPage: React.FC = () => {
  const { data, updateSettings, theme, toggleTheme, resetDemo } = useImpact();

  const [organizationName, setOrganizationName] = useState(data.settings.organizationName);
  const [userName, setUserName] = useState(data.settings.userName);
  const [userRole, setUserRole] = useState(data.settings.userRole);
  const [simulatedRoleView, setSimulatedRoleView] = useState<AppSettings['simulatedRoleView']>(
    data.settings.simulatedRoleView
  );
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: organizationName.trim() || 'Fondation Horizon Développement',
      userName: userName.trim() || 'Claire RAZAFINDRAKOTO',
      userRole: userRole.trim() || 'Responsable des programmes',
      simulatedRoleView,
    });
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Paramètres
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Préférences d'apparence, profil simulé et gestion des données locales de démonstration.
        </p>
      </div>

      {/* Explicit demonstration disclaimer */}
      <div className="rounded-md border border-[#C18A55]/40 bg-[#C18A55]/10 p-3.5 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#C18A55] shrink-0 mt-0.5" />
        <div className="text-xs text-ink leading-relaxed space-y-0.5">
          <div className="font-semibold">
            Environnement de présentation — Démonstration interactive sans serveur
          </div>
          <p className="text-ink-muted">
            Toutes les données affichées sont fictives. Les créations et modifications sont
            enregistrées localement dans votre navigateur (LocalStorage). Cet environnement ne
            comporte ni authentification réelle, ni contrôle d'accès serveur, ni stockage cloud.
          </p>
        </div>
      </div>

      {/* Appearance Theme Switcher */}
      <section className="rounded-md border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-ink">
            Apparence de l'interface
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Alternez entre le mode clair (#EFF5F1 / #FFFFFF / #16865B) et le mode sombre (#11251F / #1D382E / #39C58B).
          </p>
        </div>
        <div className="inline-flex rounded border border-border bg-canvas p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (theme !== 'light') toggleTheme();
            }}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              theme === 'light'
                ? 'bg-primary text-primary-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            <span>Mode clair</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (theme !== 'dark') toggleTheme();
            }}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'bg-primary text-primary-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span>Mode sombre</span>
          </button>
        </div>
      </section>

      <form
        onSubmit={handleSave}
        className="rounded-md border border-border bg-surface p-4 sm:p-4 space-y-4"
      >
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <UserAvatar />
          <div>
            <div className="font-display text-base font-semibold text-ink">
              {data.settings.userName}
            </div>
            <div className="text-xs text-ink-muted">{data.settings.userRole}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nom de l'organisation (fictive)
            </label>
            <input
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nom de l'utilisateur affiché
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Fonction affichée
            </label>
            <input
              type="text"
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Profil de rôle simulé (illustration uniquement)
            </label>
            <select
              value={simulatedRoleView}
              onChange={(e) =>
                setSimulatedRoleView(e.target.value as AppSettings['simulatedRoleView'])
              }
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            >
              {SIMULATED_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-ink-muted">
              À titre indicatif : aucune restriction de permission n'est appliquée dans cette démonstration.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-border pt-3.5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-ink hover:bg-primary-hover"
          >
            <Save className="h-4 w-4" />
            <span>Enregistrer les préférences</span>
          </button>
        </div>
      </form>

      {/* Local Data Management */}
      <section className="rounded-md border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-ink">
            Données locales de démonstration
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Restaurez les {data.programs.length} programmes, {data.projects.length} projets et{' '}
            {data.beneficiaries.length} bénéficiaires au jeu de données initial.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-2 rounded border border-[#B95E55]/40 bg-surface px-4 py-2 text-xs font-medium text-[#B95E55] hover:bg-[#B95E55]/10 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Réinitialiser les données</span>
        </button>
      </section>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemo();
          setOrganizationName('Fondation Horizon Développement');
          setUserName('Claire RAZAFINDRAKOTO');
          setUserRole('Responsable des programmes');
          setSimulatedRoleView('Responsable des programmes');
        }}
        title="Réinitialiser toutes les données ?"
        message="Toutes vos créations et modifications locales seront remplacées par le jeu de données fictif initial."
        confirmLabel="Réinitialiser"
      />
    </div>
  );
};
