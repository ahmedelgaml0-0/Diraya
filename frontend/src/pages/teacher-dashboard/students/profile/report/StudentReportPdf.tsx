import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
// Bundled font files (Vite gives their URLs): the PDF can't use the page's CSS fonts.
import arabic400 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff?url';
import arabic700 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff?url';
import latin400 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-400-normal.woff?url';
import latin700 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-700-normal.woff?url';

import type { Locale } from '../../../../../i18n/locale';
import { plural } from '../../../../../i18n/plurals';
import { tText, type MessageKey, type MessageVars } from '../../../../../i18n/t';

import { PAYMENT_STATUS } from '../profileFormat';

import type { StudentReport } from './reportData';

// The PDF report's layout. Everything it shows is worked out in reportData.ts;
// this file only places it, in the report's language and direction.

const color = {
  ink: '#171a2b',
  secondary: '#555b70',
  muted: '#6a7085',
  border: '#e4e6ef',
  page: '#f6f7fb',
  primary: '#3431e4',
  primaryTint: '#eeeffe',
  danger: '#a8261d',
};

// Helvetica (built into PDFs) has no Arabic letters. The Arabic report uses
// IBM Plex Sans Arabic in two files: Latin letters and digits from the first,
// Arabic from the second (react-pdf falls back per character).
Font.register({
  family: 'PlexLatin',
  fonts: [{ src: latin400 }, { src: latin700, fontWeight: 700 }],
});
Font.register({
  family: 'PlexArabic',
  fonts: [{ src: arabic400 }, { src: arabic700, fontWeight: 700 }],
});

function makeStyles(locale: Locale) {
  const rtl = locale === 'ar';
  const regular = rtl ? { fontFamily: ['PlexLatin', 'PlexArabic'] } : { fontFamily: 'Helvetica' };
  const bold = rtl
    ? { fontFamily: ['PlexLatin', 'PlexArabic'], fontWeight: 700 as const }
    : { fontFamily: 'Helvetica-Bold' };
  // Letter spacing pulls Arabic letters apart, so the spaced-out labels lose it.
  const spaced = (value: number) => (rtl ? 0 : value);
  const row = rtl ? ('row-reverse' as const) : ('row' as const);

  return StyleSheet.create({
    page: {
      padding: 40,
      paddingBottom: 56,
      ...regular,
      fontSize: 10,
      color: color.ink,
      textAlign: rtl ? 'right' : 'left',
    },
    header: {
      flexDirection: row,
      justifyContent: 'space-between',
      borderBottom: `2 solid ${color.primary}`,
      paddingBottom: 12,
    },
    brand: { fontSize: 9, ...bold, color: color.primary, letterSpacing: spaced(1) },
    title: { fontSize: 18, ...bold, marginTop: 2 },
    headerRight: { alignItems: rtl ? 'flex-start' : 'flex-end', justifyContent: 'flex-end' },
    period: { fontSize: 11, fontFamily: 'Helvetica-Bold' },
    small: { fontSize: 9, color: color.muted, marginTop: 2 },
    student: { marginTop: 18 },
    name: { fontSize: 16, fontFamily: 'Helvetica-Bold' },
    tiles: { flexDirection: row, gap: 10, marginTop: 16 },
    tile: { flex: 1, backgroundColor: color.page, borderRadius: 6, padding: 10 },
    tileLabel: { fontSize: 8, ...bold, color: color.muted, letterSpacing: spaced(0.6) },
    tileValue: { fontSize: 16, ...bold, marginTop: 4 },
    section: { marginTop: 22 },
    sectionTitle: { fontSize: 12, ...bold, marginBottom: 6 },
    row: { flexDirection: row, borderBottom: `1 solid ${color.border}`, paddingVertical: 5 },
    headRow: {
      flexDirection: row,
      backgroundColor: color.primaryTint,
      paddingVertical: 5,
      borderRadius: 3,
    },
    head: { ...bold, fontSize: 8, color: color.secondary },
    cell: { paddingHorizontal: 6 },
    note: { fontSize: 8.5, color: color.danger, paddingHorizontal: 6, paddingBottom: 5 },
    empty: { color: color.muted, paddingVertical: 6 },
    footer: {
      position: 'absolute',
      bottom: 24,
      left: 40,
      right: 40,
      flexDirection: row,
      justifyContent: 'space-between',
      fontSize: 8,
      color: color.muted,
    },
  });
}

const money = (amount: number, locale: Locale) =>
  locale === 'ar'
    ? `${amount.toLocaleString('ar-EG-u-nu-latn')} ج.م`
    : `${amount.toLocaleString('en-GB')} EGP`;
const percent = (value: number | null) => (value === null ? '—' : `${value}%`);

// A table row: each cell's width as a flex share.
type Styles = ReturnType<typeof makeStyles>;

function Row({
  cells,
  widths,
  isHead = false,
  styles,
}: {
  cells: string[];
  widths: number[];
  isHead?: boolean;
  styles: Styles;
}) {
  return (
    <View
      style={isHead ? styles.headRow : styles.row}
      wrap={false}
    >
      {cells.map((cell, i) => (
        <Text
          key={i}
          style={[styles.cell, { flex: widths[i] }, isHead ? styles.head : {}]}
        >
          {cell}
        </Text>
      ))}
    </View>
  );
}

function Tile({
  label,
  value,
  detail,
  styles,
}: {
  label: string;
  value: string;
  detail: string;
  styles: Styles;
}) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.small}>{detail}</Text>
    </View>
  );
}

function StudentReportPdf({ report }: { report: StudentReport }) {
  const { student, attendance, exams, fees } = report;
  const marked = exams.rows.filter((exam) => exam.percent !== null).length;
  const { locale } = report;
  const styles = makeStyles(locale);
  // tText: the PDF's fonts would draw the screen's invisible isolates as boxes.
  const tr = (key: MessageKey, vars?: MessageVars) => tText(key, vars, locale);
  // Columns run right to left in Arabic, so each table's cells keep their order
  // and the row style (row-reverse) mirrors them.

  return (
    <Document
      title={`${student.name} · ${report.period.label}`}
      author={report.teacherName}
      creator={tr('Diraya')}
    >
      <Page
        size="A4"
        style={styles.page}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>{tr('Diraya').toUpperCase()}</Text>
            <Text style={styles.title}>{tr('Student report')}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.period}>{report.period.label}</Text>
            <Text style={styles.small}>
              {tr('Prepared by {teacher} on {date}', {
                teacher: report.teacherName,
                date: report.preparedOn,
              })}
            </Text>
          </View>
        </View>

        <View style={styles.student}>
          <Text style={styles.name}>{student.name}</Text>
          <Text style={styles.small}>
            {student.code} · {student.gradeName} · {student.groupName}
          </Text>
        </View>

        <View style={styles.tiles}>
          <Tile
            label={tr('Attendance')}
            value={percent(attendance.rate)}
            detail={
              attendance.total === 0
                ? tr('No sessions')
                : tr('{attended} of {total} sessions', {
                    attended: attendance.attended,
                    total: attendance.total,
                  })
            }
            styles={styles}
          />
          <Tile
            label={tr('Average mark')}
            value={percent(exams.average)}
            detail={
              marked === 0
                ? tr('No marks')
                : tr('{exams} with a mark', { exams: plural(marked, 'exam', locale) })
            }
            styles={styles}
          />
          <Tile
            label={tr('Fees')}
            value={fees.owed === 0 ? tr('All paid') : money(fees.owed, locale)}
            detail={fees.owed === 0 ? tr('Nothing owed') : tr('still owed')}
            styles={styles}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tr('Attendance')}</Text>
          <Row
            isHead
            widths={[3, 2, 2, 2, 2, 2]}
            cells={[
              tr('Month'),
              tr('Present'),
              tr('Late'),
              tr('Absent'),
              tr('Excused'),
              tr('Rate'),
            ]}
            styles={styles}
          />
          {attendance.rows.map((row) => (
            <View
              key={row.month}
              wrap={false}
            >
              <Row
                widths={[3, 2, 2, 2, 2, 2]}
                cells={[
                  row.label,
                  `${row.present}`,
                  `${row.late}`,
                  `${row.absent}`,
                  `${row.excused}`,
                  percent(row.rate),
                ]}
                styles={styles}
              />
              {row.absences.length > 0 && (
                <Text style={styles.note}>
                  {tr('Absent: {days}', { days: row.absences.join(tr(', ')) })}
                </Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tr('Exams & marks')}</Text>
          {exams.rows.length === 0 ? (
            <Text style={styles.empty}>{tr('No exams in this period.')}</Text>
          ) : (
            <>
              <Row
                isHead
                widths={[2.2, 4, 2, 1.6]}
                cells={[tr('Date'), tr('Exam'), tr('Mark'), '%']}
                styles={styles}
              />
              {exams.rows.map((exam) => (
                <Row
                  key={exam.examId}
                  widths={[2.2, 4, 2, 1.6]}
                  cells={[
                    exam.day,
                    exam.title,
                    exam.status === 'scored'
                      ? `${exam.score} / ${exam.maxScore}`
                      : exam.status === 'absent'
                        ? tr('Absent')
                        : tr('No mark yet'),
                    percent(exam.percent),
                  ]}
                  styles={styles}
                />
              ))}
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tr('Fees')}</Text>
          {fees.rows.length === 0 ? (
            <Text style={styles.empty}>{tr('No fees in this period.')}</Text>
          ) : (
            <>
              <Row
                isHead
                widths={[3, 2, 2, 3]}
                cells={[tr('Month'), tr('Due'), tr('Paid'), tr('Status')]}
                styles={styles}
              />
              {fees.rows.map((fee) => (
                <Row
                  key={fee.month}
                  widths={[3, 2, 2, 3]}
                  cells={[
                    new Date(`${fee.month}-01T00:00:00Z`).toLocaleString(
                      locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
                      {
                        month: 'long',
                        year: 'numeric',
                        timeZone: 'UTC',
                      }
                    ),
                    money(fee.amountDue, locale),
                    money(fee.amountPaid, locale),
                    fee.status === 'skipped' && fee.skipReason
                      ? tr('Skipped ({reason})', { reason: fee.skipReason })
                      : tr(PAYMENT_STATUS[fee.status].label),
                  ]}
                  styles={styles}
                />
              ))}
            </>
          )}
        </View>

        <View
          style={styles.footer}
          fixed
        >
          <Text>
            {student.name} · {report.period.label}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              tr('Page {page} of {total}', { page: pageNumber, total: totalPages })
            }
          />
        </View>
      </Page>
    </Document>
  );
}

export default StudentReportPdf;
