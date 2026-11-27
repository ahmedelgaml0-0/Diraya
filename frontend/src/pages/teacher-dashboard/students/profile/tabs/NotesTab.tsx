import { useOutletContext } from 'react-router-dom';

import NotesPanel from '../components/NotesPanel';
import SectionCard from '../components/SectionCard';
import type { ProfileOutletContext } from '../profileTypes';
import { t } from '../../../../../i18n/t';

// /teacher/students/:studentId/notes — all of the teacher's notes.
function NotesTab() {
  const { data, actions } = useOutletContext<ProfileOutletContext>();

  return (
    <div className="max-w-2xl">
      <SectionCard title={t('Your notes')}>
        <NotesPanel
          notes={data.notes}
          onAddNote={actions.addNote}
        />
      </SectionCard>
    </div>
  );
}

export default NotesTab;
