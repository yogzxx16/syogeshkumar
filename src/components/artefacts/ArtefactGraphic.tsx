import type { ArtefactKind } from '@/content/projects';
import { SwapCards } from './SwapCards';
import { Ticket } from './Ticket';
import { EcgStrip } from './EcgStrip';
import { PillLabel } from './PillLabel';
import { KanbanCards } from './KanbanCards';
import { Ledger } from './Ledger';
import { Tag } from './Tag';
import { StickerArtefact } from './StickerArtefact';
import { LeafSensor } from './LeafSensor';

export function ArtefactGraphic({ kind }: { kind: ArtefactKind }) {
  switch (kind) {
    case 'swapcards':
      return <SwapCards />;
    case 'ticket':
      return <Ticket />;
    case 'ecg':
      return <EcgStrip />;
    case 'pill':
      return <PillLabel />;
    case 'kanban':
      return <KanbanCards />;
    case 'ledger':
      return <Ledger />;
    case 'tag':
      return <Tag />;
    case 'sticker':
      return <StickerArtefact />;
    case 'leaf':
      return <LeafSensor />;
  }
}
