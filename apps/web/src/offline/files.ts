// Isi berkas jawaban tes & angket. Dipakai untuk unduhan berkas DAN unggahan Supabase (cloud/sync.ts),
// sehingga keduanya selalu sama persis.
import type { AssessmentSubmission, StudentProfile, SurveySubmission } from '@gradika/shared';
import type { TestRecord } from './db';

/** Status angket di tabel settings (kunci 'survey'). */
export interface SurveyState {
  likert: Record<string, number>;
  load: Record<string, number>;
  index: number;
  startedAt: string;
  submittedAt?: string;
}

export function submissionFile(rec: TestRecord, p: StudentProfile): AssessmentSubmission {
  return {
    format: 'gradika-tes-v2',
    kind: rec.kind,
    researchCode: p.researchCode,
    student: { name: p.name, className: p.className, absen: p.absen },
    answers: rec.answers,
    loadRatings: rec.loadRatings,
    startedAt: rec.startedAt,
    submittedAt: rec.submittedAt ?? new Date().toISOString(),
  };
}

export function surveyFile(s: SurveyState, p: StudentProfile): SurveySubmission {
  return {
    format: 'gradika-angket-v1',
    researchCode: p.researchCode,
    student: { name: p.name, className: p.className, absen: p.absen },
    likert: s.likert,
    load: s.load,
    submittedAt: s.submittedAt ?? new Date().toISOString(),
  };
}
