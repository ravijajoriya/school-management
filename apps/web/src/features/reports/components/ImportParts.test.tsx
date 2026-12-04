import type { ImportResult } from '@school/shared';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fileProblem, fileSize } from './import-file';
import { ColumnsAccordion, ImportResults, PastImports, SpreadsheetPicker } from './ImportParts';

const result = (over: Partial<ImportResult> = {}): ImportResult => ({
  type: 'students',
  fileName: 'students.csv',
  dryRun: true,
  totalRows: 2,
  validRows: 2,
  errors: [],
  created: 0,
  reconciliation: [{ label: 'Students', file: 2, system: '—', ok: true }],
  ...over,
});

describe('import file helpers', () => {
  it('formats sizes and rejects other file types or files over the limit', () => {
    expect(fileSize(512)).toBe('512 B');
    expect(fileSize(2048)).toBe('2.0 KB');
    expect(fileProblem(new File(['a'], 'notes.pdf'))).toMatch(/\.xlsx or \.csv/);
    expect(fileProblem(new File(['a'], 'students.CSV'))).toBeNull();
    const big = new File(['a'], 'big.xlsx');
    Object.defineProperty(big, 'size', { value: 6 * 1024 * 1024 });
    expect(fileProblem(big)).toMatch(/limit is 5\.0 MB/);
  });
});

describe('SpreadsheetPicker', () => {
  function Harness() {
    const [file, setFile] = useState<File | null>(null);
    const ref = useRef<HTMLInputElement>(null);
    return (
      <>
        <label htmlFor="f">Spreadsheet</label>
        <SpreadsheetPicker id="f" file={file} inputRef={ref} onFile={setFile} />
      </>
    );
  }

  it('picks a file (by tap or drop), shows its name and size, and removes it', async () => {
    render(<Harness />);
    const input = screen.getByLabelText(/Spreadsheet/);
    await userEvent.upload(input, new File(['a,b'], 'students.csv', { type: 'text/csv' }));
    expect(screen.getByText('students.csv')).toBeInTheDocument();
    expect(screen.getByText(/3 B/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove students.csv' }));
    expect(screen.getByText(/Choose file/)).toBeInTheDocument();

    fireEvent.drop(screen.getByText(/Choose file/).closest('label')!, {
      dataTransfer: { files: [new File(['x'], 'staff.xlsx')] },
    });
    expect(screen.getByText('staff.xlsx')).toBeInTheDocument();
  });
});

describe('ImportResults', () => {
  it('lists each problem with its row and column', () => {
    render(
      <ImportResults
        result={result({
          validRows: 1,
          errors: [{ row: 4, column: 'first_name', message: 'Enter the first name' }],
        })}
      />,
    );
    expect(screen.getByText('Please fix the following issues')).toBeInTheDocument();
    expect(screen.getByText(/1 problem in 2 rows\. Nothing was saved/)).toBeInTheDocument();
    const cards = within(screen.getByRole('list', { name: 'Problems' }));
    expect(cards.getByText('Row 4')).toBeInTheDocument();
    expect(cards.getByText('first_name')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'first_name' })).toBeInTheDocument();
  });

  it('gives the go-ahead after a clean check, and the reconciliation after an import', () => {
    const { rerender } = render(<ImportResults result={result()} />);
    expect(screen.getByText('File is ready to import')).toBeInTheDocument();
    expect(screen.getByText('All 2 rows are valid. Click Import to add them.')).toBeInTheDocument();
    expect(screen.getByText('File summary')).toBeInTheDocument();

    rerender(<ImportResults result={result({ dryRun: false, created: 2 })} />);
    expect(screen.getByText('Imported 2 records from students.csv.')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Students 2 — Matches/ })).toBeInTheDocument();
  });
});

describe('ColumnsAccordion', () => {
  it('opens to the columns, marking the required ones', async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <ColumnsAccordion
          open={open}
          onToggle={() => setOpen((o) => !o)}
          columns={[
            { name: 'first_name', required: true, description: '', example: '' },
            { name: 'gender', required: false, description: 'MALE, FEMALE', example: '' },
          ]}
        />
      );
    }
    render(<Harness />);
    expect(screen.getByText('first_name')).not.toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: /Columns/ }));
    expect(screen.getByText('first_name')).toBeVisible();
    expect(screen.getByLabelText('required')).toBeInTheDocument();
    expect(screen.getByText('MALE, FEMALE')).toBeInTheDocument();
  });
});

describe('PastImports', () => {
  it('shows an empty state, or each import with created of rows', () => {
    const { rerender } = render(<PastImports items={[]} />);
    expect(screen.getByText('Nothing imported yet')).toBeInTheDocument();
    expect(screen.getByText('0 imports')).toBeInTheDocument();
    rerender(
      <PastImports
        items={[
          {
            id: 'h1',
            type: 'students',
            fileName: 'students.csv',
            rows: 2,
            created: 2,
            by: 'School Administrator',
            at: '2026-12-04T05:00:00.000Z',
          },
        ]}
      />,
    );
    expect(screen.getByText('1 import')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '2 of 2' })).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Past imports' })).getByText('2 of 2'),
    ).toBeInTheDocument();
  });
});
