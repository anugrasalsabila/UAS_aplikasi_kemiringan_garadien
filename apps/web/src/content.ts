// Akses konten JSON dari packages/content (dibundel agar tersedia offline).
import type {
  Assessment,
  Survey,
  Misconception,
  MisconceptionId,
  Module,
  ModuleSummary,
  TestKind,
} from '@gradika/shared';
import index from '../../../packages/content/modules/index.json';
import misconceptionsJson from '../../../packages/content/misconceptions.json';
import m0 from '../../../packages/content/modules/M0.json';
import m1 from '../../../packages/content/modules/M1.json';
import m2 from '../../../packages/content/modules/M2.json';
import m3 from '../../../packages/content/modules/M3.json';
import m4 from '../../../packages/content/modules/M4.json';
import m5 from '../../../packages/content/modules/M5.json';
import pretest from '../../../packages/content/assessments/pretest.json';
import posttest from '../../../packages/content/assessments/posttest.json';
import angketSiswa from '../../../packages/content/surveys/angket-siswa.json';

export const moduleIndex = index as ModuleSummary[];
export const modules: Record<string, Module> = {
  M0: m0 as unknown as Module,
  M1: m1 as unknown as Module,
  M2: m2 as unknown as Module,
  M3: m3 as unknown as Module,
  M4: m4 as unknown as Module,
  M5: m5 as unknown as Module,
};

export const assessments: Record<TestKind, Assessment> = {
  pretest: pretest as unknown as Assessment,
  posttest: posttest as unknown as Assessment,
};

export const studentSurvey = angketSiswa as unknown as Survey;

const misconceptions = misconceptionsJson as Misconception[];
export function getMisconception(id: MisconceptionId | null): Misconception | undefined {
  return misconceptions.find((m) => m.id === id);
}
