import { ConfirmSheet } from '@/src/components/ui';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'store' | 'confirmEnd' | 'setConfirmEnd' | 'm'>;

export function EndInningsConfirmation({ controller }: { controller: Props }) {
  const { store, confirmEnd, setConfirmEnd, m } = controller;
  return (<ConfirmSheet
    visible={confirmEnd}
    title={m.format === 'Test' ? 'Declare this innings?' : 'End this innings?'}
    message={m.format === 'Test' ? 'The captain will declare the innings closed at the current score.' : 'The innings will be closed with the current score. You can still undo the last ball afterwards.'}
    confirmLabel={m.format === 'Test' ? 'Declare innings' : 'End innings'}
    onCancel={() => setConfirmEnd(false)}
    onConfirm={() => {
      store.endInnings(m.id);
      setConfirmEnd(false);
    }}
  />);
}
