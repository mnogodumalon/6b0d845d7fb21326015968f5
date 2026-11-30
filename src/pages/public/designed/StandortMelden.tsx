// Generated from the plan — the page „standort-melden“: its workings are the hook, its look the design.
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { ENTRY_DESIGNS } from '@/config/designs';
import { useStandortMeldenPage } from '@/lib/journey/pages/StandortMelden';

export default function StandortMelden() {
  return <DesignedEntry page={useStandortMeldenPage()} design={ENTRY_DESIGNS['standort-melden']} />;
}
