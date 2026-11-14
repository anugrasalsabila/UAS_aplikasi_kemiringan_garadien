// Rekap angket siswa di halaman guru: kepraktisan per aspek (%) dan beban kognitif IL/EL/GL (0–10).
import type { SurveySubmission } from '@gradika/shared';
import { Button } from '../../components/Button';
import { studentSurvey as survey } from '../../content';
import { downloadFile } from '../../download';
import { mean, toCsv } from '../../engine/research';
import { practicalityCategory, scoreSurvey } from '../../engine/survey';

export function SurveySummary({ surveys }: { surveys: SurveySubmission[] }) {
  if (surveys.length === 0)
    return <p className="text-muted">Belum ada berkas angket (gradika-angket-….json).</p>;

  const rows = surveys.map((s) => ({ s, r: scoreSurvey(survey, s.likert, s.load) }));
  const avg = (f: (x: (typeof rows)[number]) => number | null) =>
    mean(rows.map(f).filter((v): v is number => typeof v === 'number'));
  const total = avg((x) => x.r.total);

  const exportCsv = (withNames: boolean) => {
    const likertIds = survey.likert.aspects.flatMap((a) => a.items.map((i) => i.id));
    const loadIds = survey.load.items.map((i) => i.id);
    const header = [
      ...(withNames ? ['nama', 'kelas', 'absen'] : []),
      'researchCode',
      ...likertIds,
      ...survey.likert.aspects.map((a) => `persen_${a.id}`),
      'persen_total',
      ...loadIds,
      'IL',
      'EL',
      'GL',
    ];
    const body = rows.map(({ s, r }) => [
      ...(withNames
        ? [s.student?.name ?? '', s.student?.className ?? '', s.student?.absen ?? null]
        : []),
      s.researchCode,
      ...likertIds.map((id) => s.likert[id] ?? null),
      ...survey.likert.aspects.map((a) => r.byAspect[a.id] ?? null),
      r.total,
      ...loadIds.map((id) => s.load[id] ?? null),
      r.load.IL,
      r.load.EL,
      r.load.GL,
    ]);
    downloadFile(
      withNames ? 'gradika-angket-guru.csv' : 'gradika-angket-anonim.csv',
      toCsv([header, ...body]),
      'text/csv',
    );
  };

  return (
    <div className="space-y-2">
      <p className="rounded-btn bg-lemon px-3 py-2">
        Kepraktisan ({rows.length} siswa): <strong>{total ?? '—'}%</strong> —{' '}
        {practicalityCategory(total)}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-small">
          <thead>
            <tr className="bg-mint text-left">
              <th className="p-2">Aspek</th>
              <th className="p-2">Rata-rata</th>
              <th className="p-2">Kategori</th>
            </tr>
          </thead>
          <tbody>
            {survey.likert.aspects.map((a) => {
              const v = avg((x) => x.r.byAspect[a.id] ?? null);
              return (
                <tr key={a.id} className="border-b border-grid">
                  <td className="p-2">{a.label}</td>
                  <td className="p-2">{v ?? '—'}%</td>
                  <td className="p-2">{practicalityCategory(v)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-small">
          <caption className="p-2 text-left font-bold">Beban kognitif (0–10, Leppink dkk.)</caption>
          <thead>
            <tr className="bg-mint text-left">
              <th className="p-2">Intrinsik (IL)</th>
              <th className="p-2">Ekstrinsik (EL)</th>
              <th className="p-2">Germane (GL)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2">{avg((x) => x.r.load.IL) ?? '—'}</td>
              <td className="p-2">{avg((x) => x.r.load.EL) ?? '—'}</td>
              <td className="p-2">{avg((x) => x.r.load.GL) ?? '—'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-small text-muted">
        Harapan desain: EL rendah (penyajian tidak membebani), GL tinggi (aplikasi membantu
        memahami).
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => exportCsv(true)}>
          ⬇ Angket — rekap guru
        </Button>
        <Button variant="secondary" onClick={() => exportCsv(false)}>
          ⬇ Angket — anonim (penelitian)
        </Button>
      </div>
    </div>
  );
}
