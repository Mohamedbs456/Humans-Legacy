import type { ComponentType } from 'react';
import { EXHIBITS } from '../../data/exhibits';
import type { ExhibitId, ExhibitRenderProps } from '../../types/museum';
import { RotundaHall } from './RotundaHall';
import { ExhibitPedestal } from './ExhibitPedestal';
import { ExhibitWrapper } from './ExhibitWrapper';
import { GenerativeAIExhibit } from './exhibits/GenerativeAIExhibit';
import { NeuralChipExhibit } from './exhibits/NeuralChipExhibit';
import { Printing3DExhibit } from './exhibits/Printing3DExhibit';
import { BioConcreteExhibit } from './exhibits/BioConcreteExhibit';
import { QuantumComputerExhibit } from './exhibits/QuantumComputerExhibit';
import { MedicalNanobotsExhibit } from './exhibits/MedicalNanobotsExhibit';
import { FusionReactorExhibit } from './exhibits/FusionReactorExhibit';
import { DysonSwarmExhibit } from './exhibits/DysonSwarmExhibit';

/**
 * Exhibit registry — 4 West Wing (2006–2026) + 4 East Wing (2026–2046) exhibits.
 */
const EXHIBIT_REGISTRY: Record<ExhibitId, ComponentType<ExhibitRenderProps>> = {
  'generative-ai': GenerativeAIExhibit,
  'neural-chip': NeuralChipExhibit,
  'printing-3d': Printing3DExhibit,
  'bio-concrete': BioConcreteExhibit,
  'quantum-computer': QuantumComputerExhibit,
  'medical-nanobots': MedicalNanobotsExhibit,
  'dyson-swarm': DysonSwarmExhibit,
  'fusion-reactor': FusionReactorExhibit,
};

export function RotundaScene() {
  return (
    <group name="meridian-scene-root">
      <RotundaHall />
      {EXHIBITS.map((exhibit) => (
        <ExhibitPedestal key={exhibit.id} config={exhibit}>
          <ExhibitWrapper
            config={exhibit}
            component={EXHIBIT_REGISTRY[exhibit.id]}
          />
        </ExhibitPedestal>
      ))}
    </group>
  );
}
