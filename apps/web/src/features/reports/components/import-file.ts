import { MAX_IMPORT_BYTES } from '@school/shared';

/** "12.4 KB" / "1.2 MB". */
export const fileSize = (bytes: number) =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Why a picked file can't be used (wrong type or too big), or null when it can. */
export function fileProblem(f: File): string | null {
  if (!/\.(csv|xlsx)$/i.test(f.name)) return 'Choose an .xlsx or .csv file.';
  if (f.size > MAX_IMPORT_BYTES)
    return `The file is ${fileSize(f.size)}; the limit is ${fileSize(MAX_IMPORT_BYTES)}.`;
  return null;
}
