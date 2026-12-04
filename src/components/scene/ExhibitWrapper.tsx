import { useCallback, type ComponentType } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { ExhibitConfig, ExhibitRenderProps } from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';

interface ExhibitWrapperProps {
  config: ExhibitConfig;
  component: ComponentType<ExhibitRenderProps>;
}

/**
 * Reusable exhibit mount.
 * - Subscribes to narrow store slices for this exhibit only (no full-store re-renders).
 * - Injects a stable ExhibitRenderProps contract into the exhibit component.
 * - Clicking any non-interactive part of an unfocused exhibit focuses it.
 */
export function ExhibitWrapper({
  config,
  component: ExhibitComponent,
}: ExhibitWrapperProps) {
  const isFocused = useMuseumStore((s) => s.activeExhibitId === config.id);
  const activated = useMuseumStore(
    (s) => s.exhibitStates[config.id].activated,
  );
  const cutaway = useMuseumStore((s) => s.exhibitStates[config.id].cutaway);
  const selectedComponentId = useMuseumStore((s) =>
    s.activeExhibitId === config.id ? s.selectedComponentId : null,
  );
  const selectedSatelliteIndex = useMuseumStore((s) =>
    s.activeExhibitId === config.id ? s.selectedSatelliteIndex : null,
  );
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);

  const focusThisExhibit = useCallback(() => {
    const st = useMuseumStore.getState();
    st.focusExhibit(config.id);
    st.announce(`Focused on ${config.title}, ${config.year}.`);
  }, [config]);

  const onSelectComponent = useCallback(
    (componentId: string) => {
      const st = useMuseumStore.getState();
      if (st.activeExhibitId !== config.id) {
        focusThisExhibit();
        return;
      }
      const next = st.selectedComponentId === componentId ? null : componentId;
      st.selectComponent(next);
      const comp = next
        ? config.components.find((c) => c.id === next)
        : undefined;
      st.announce(
        comp ? `Inspecting ${comp.name}.` : 'Cleared component highlight.',
      );
    },
    [config, focusThisExhibit],
  );

  const onSelectSatellite = useCallback(
    (index: number) => {
      const st = useMuseumStore.getState();
      if (st.activeExhibitId !== config.id) {
        focusThisExhibit();
        return;
      }
      const next = st.selectedSatelliteIndex === index ? null : index;
      st.selectSatellite(next);
      st.announce(
        next === null
          ? 'Released collector satellite lock.'
          : `Locked power beam on collector satellite ${index + 1}.`,
      );
    },
    [config, focusThisExhibit],
  );

  return (
    <group
      name={`exhibit-${config.id}`}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (!isFocused) focusThisExhibit();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        if (isFocused) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (!isFocused) document.body.style.cursor = 'auto';
      }}
    >
      <ExhibitComponent
        config={config}
        isFocused={isFocused}
        activated={activated}
        cutaway={cutaway}
        selectedComponentId={selectedComponentId}
        selectedSatelliteIndex={selectedSatelliteIndex}
        reducedMotion={reducedMotion}
        onSelectComponent={onSelectComponent}
        onSelectSatellite={onSelectSatellite}
      />
    </group>
  );
}
