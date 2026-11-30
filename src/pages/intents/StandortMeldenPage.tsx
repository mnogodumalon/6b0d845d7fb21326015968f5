/**
 * Standort melden — 5-Schritt-Wizard.
 * Steps: 1) Zweck wählen → 2) Position & Titel → 3) Adresse & Beschreibung → 4) Notizen & Melder → 5) Prüfen & anlegen.
 * Reads: zwecke. Writes: standorte (via useStandortMeldenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText } from '@/lib/journey';
import { useStandortMeldenFlow } from '@/lib/journey/flows/StandortMelden';
import { tx } from '@/i18n';

export default function StandortMeldenPage() {
  const [step, setStep] = useState(1);
  const flow = useStandortMeldenFlow({
    steps: {
      zweck: 1,
      position: 2, titel: 2,
      strasse: 3, hausnummer: 3, postleitzahl: 3, ort: 3, beschreibung: 3,
      notizen: 4, melder_vorname: 4, melder_nachname: 4, melder_email: 4,
    },
    items: {
      zweck: r => ({
        id: r.id,
        title: fieldText(r, 'bezeichnung'),
        subtitle: fieldText(r, 'beschreibung') || undefined,
      }),
    },
  });
  const form = flow.forms.standorte;

  return (
    <IntentWizardShell
      title={tx('Standort melden')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Erfasse einen neuen Standort mit Position, Adresse und deinen Kontaktdaten.'),
        needs: [tx('Zweck des Standorts'), tx('Position auf der Karte'), tx('Adresse (optional)')],
      }}
    >
      <WizardStep label={tx('Zweck')} description={tx('Wofür wird der Standort gemeldet?')}>
        <EntitySelectStep
          {...flow.picks.zweck.select}
          {...flow.pick('zweck')}
          searchPlaceholder={tx('Zweck suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Position')} description={tx('Markiere den Standort auf der Karte und gib ihm einen Titel.')}>
        <div className="space-y-4">
          <Bound form={form} name="position" />
          <Bound form={form} name="titel" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Adresse')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Adresse')} description={tx('Ergänze die Adresse und eine kurze Beschreibung.')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Bound form={form} name="strasse" />
            </div>
            <Bound form={form} name="hausnummer" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Bound form={form} name="postleitzahl" />
            <div className="sm:col-span-2">
              <Bound form={form} name="ort" />
            </div>
          </div>
          <Bound form={form} name="beschreibung" rows={4} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Melder')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Melder')} description={tx('Notizen und deine Kontaktdaten — alles optional.')}>
        <div className="space-y-4">
          <Bound form={form} name="notizen" rows={3} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="melder_vorname" />
            <Bound form={form} name="melder_nachname" />
          </div>
          <Bound form={form} name="melder_email" />
          <StepNav
            onBack={() => setStep(3)}
            onNext={() => flow.validateStep(4)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Der Standort wird mit dem gewählten Zweck angelegt und ist sofort im Team sichtbar.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Standort gemeldet')}
          next={[
            { label: tx('Weiteren Standort melden'), onClick: () => flow.reset() },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
