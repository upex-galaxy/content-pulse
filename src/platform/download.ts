export function downloadFile(file: { name: string, content: string, type: string }): void {
  const blob = new Blob([file.content], { type: file.type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const BOM = String.fromCharCode(0xFEFF);

export function downloadCsv(name: string, csv: string): void {
  downloadFile({ name, content: `${BOM}${csv}`, type: 'text/csv;charset=utf-8' });
}
