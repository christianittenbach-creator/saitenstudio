import { useStore } from '../../state/store.tsx'
import { Segment } from '../Controls.tsx'
import { ChangesPanel } from './ChangesPanel.tsx'
import { MetroPanel } from './MetroPanel.tsx'
import { NotesPanel } from './NotesPanel.tsx'

export function PracticeView() {
  const { practicePane, setPracticePane } = useStore()
  return (
    <section className="stack">
      <Segment
        label="Übungsart"
        value={practicePane}
        onChange={setPracticePane}
        options={[
          { id: 'changes', label: 'Wechsel' },
          { id: 'metro', label: 'Takt' },
          { id: 'notes', label: 'Töne' },
        ]}
      />
      {practicePane === 'changes' && <ChangesPanel />}
      {practicePane === 'metro' && <MetroPanel />}
      {practicePane === 'notes' && <NotesPanel />}
    </section>
  )
}
